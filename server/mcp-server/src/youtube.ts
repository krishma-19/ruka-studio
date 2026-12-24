import { google } from "googleapis";
import { createReadStream } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { existsSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";

const dataDir = resolve(process.cwd(), "../../data");
const tokenPath = resolve(process.cwd(), process.env.YOUTUBE_TOKEN_PATH ?? "../../data/youtube-oauth.json");
const statePath = resolve(dataDir, "youtube-oauth-state.json");
const scopes = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/yt-analytics.readonly"
];

function oauthConfig() {
  const { YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REDIRECT_URI } = process.env;
  if (!YOUTUBE_CLIENT_ID || !YOUTUBE_CLIENT_SECRET || !YOUTUBE_REDIRECT_URI) {
    throw new Error("Configure YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET and YOUTUBE_REDIRECT_URI first.");
  }
  return { clientId: YOUTUBE_CLIENT_ID, clientSecret: YOUTUBE_CLIENT_SECRET, redirectUri: YOUTUBE_REDIRECT_URI };
}
async function readTokens() {
  try { return JSON.parse(await readFile(tokenPath, "utf8")); } catch { return null; }
}
async function persistTokens(tokens: Record<string, unknown>) {
  await mkdir(dirname(tokenPath), { recursive: true });
  const old = await readTokens();
  await writeFile(tokenPath, JSON.stringify({ ...(old ?? {}), ...tokens }), { mode: 0o600 });
}
async function client() {
  const config = oauthConfig();
  const auth = new google.auth.OAuth2(config.clientId, config.clientSecret, config.redirectUri);
  const tokens = await readTokens();
  if (!tokens) throw new Error("YouTube is not connected. Start OAuth at /api/youtube/auth.");
  auth.setCredentials(tokens);
  auth.on("tokens", (fresh) => { void persistTokens(fresh as Record<string, unknown>); });
  return auth;
}
export function youtubeConfigStatus() {
  const configured = Boolean(process.env.YOUTUBE_CLIENT_ID && process.env.YOUTUBE_CLIENT_SECRET && process.env.YOUTUBE_REDIRECT_URI);
  return { configured, connected: existsSync(tokenPath), scopes, redirectUriConfigured: Boolean(process.env.YOUTUBE_REDIRECT_URI), note: configured ? "OAuth credentials are configured. Complete channel authorization to connect." : "Create a Google OAuth web client and set the three YOUTUBE_* variables." };
}
export async function youtubeAuthorizationUrl() {
  const config = oauthConfig();
  const state = randomBytes(24).toString("hex");
  await mkdir(dataDir, { recursive: true });
  await writeFile(statePath, JSON.stringify({ state, createdAt: Date.now() }), { mode: 0o600 });
  const auth = new google.auth.OAuth2(config.clientId, config.clientSecret, config.redirectUri);
  return auth.generateAuthUrl({ access_type: "offline", prompt: "consent", scope: scopes, state });
}
export async function completeYoutubeOAuth(code: string, state: string) {
  let saved: { state: string; createdAt: number };
  try { saved = JSON.parse(await readFile(statePath, "utf8")); } catch { throw new Error("OAuth state missing or expired. Start connection again."); }
  if (saved.state !== state || Date.now() - saved.createdAt > 10 * 60 * 1000) throw new Error("OAuth state is invalid or expired. Start connection again.");
  const config = oauthConfig();
  const auth = new google.auth.OAuth2(config.clientId, config.clientSecret, config.redirectUri);
  const { tokens } = await auth.getToken(code);
  await persistTokens(tokens as Record<string, unknown>);
  return { connected: true, scopes, message: "YouTube channel authorization completed." };
}
export async function uploadYoutubeVideo(input: { videoPath: string; title: string; description?: string; tags?: string[]; categoryId?: string; publishAt?: string; privacyStatus?: "private" | "public" | "unlisted" }) {
  const videoPath = resolve(input.videoPath);
  if (!existsSync(videoPath) || !statSync(videoPath).isFile()) throw new Error("Video file does not exist on the server.");
  if (input.publishAt && new Date(input.publishAt).getTime() <= Date.now()) throw new Error("publishAt must be a future ISO date-time.");
  const auth = await client();
  const youtube = google.youtube({ version: "v3", auth });
  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: { title: input.title, description: input.description ?? "", tags: input.tags ?? [], categoryId: input.categoryId ?? "22" },
      status: { privacyStatus: input.publishAt ? "private" : (input.privacyStatus ?? "private"), ...(input.publishAt ? { publishAt: new Date(input.publishAt).toISOString() } : {}) }
    },
    media: { body: createReadStream(videoPath) }
  });
  return { videoId: response.data.id, title: response.data.snippet?.title, privacyStatus: response.data.status?.privacyStatus, publishAt: response.data.status?.publishAt, url: response.data.id ? `https://www.youtube.com/watch?v=${response.data.id}` : undefined };
}
export async function youtubeAnalytics(input: { startDate: string; endDate: string }) {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(input.startDate) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(input.endDate)) throw new Error("Dates must use YYYY-MM-DD.");
  const auth = await client();
  const analytics = google.youtubeAnalytics({ version: "v2", auth });
  const response = await analytics.reports.query({ ids: "channel==MINE", startDate: input.startDate, endDate: input.endDate, metrics: "views,estimatedMinutesWatched,subscribersGained,likes,comments", dimensions: "day", sort: "day" });
  return { columnHeaders: response.data.columnHeaders, rows: response.data.rows ?? [], note: "YouTube Analytics results are subject to reporting delays and API quota." };
}
export async function recommendYoutubeUploadTimes(timeZone = "Asia/Kolkata") {
  const auth = await client();
  const yt = google.youtube({ version: "v3", auth });
  const channel = await yt.channels.list({ part: ["contentDetails"], mine: true });
  const uploadsId = channel.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error("Could not find the connected channel's uploads playlist.");
  const playlist = await yt.playlistItems.list({ part: ["contentDetails"], playlistId: uploadsId, maxResults: 50 });
  const ids = (playlist.data.items ?? []).map(x => x.contentDetails?.videoId).filter((x): x is string => Boolean(x));
  if (ids.length < 3) return { sampleSize: ids.length, timeZone, recommendations: [], message: "Publish at least 3 videos before this feature can compare your channel's historical upload hours." };
  const videos = await yt.videos.list({ part: ["snippet"], id: ids.join(","), maxResults: 50 });
  const startDate = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const endDate = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  const analytics = google.youtubeAnalytics({ version: "v2", auth });
  const report = await analytics.reports.query({ ids: "channel==MINE", startDate, endDate, metrics: "views", dimensions: "video", filters: `video==${ids.join(",")}` });
  const viewsByVideo = new Map((report.data.rows ?? []).map(row => [String(row[0]), Number(row[1] ?? 0)]));
  const buckets = new Map<number, number[]>();
  for (const video of videos.data.items ?? []) {
    const published = video.snippet?.publishedAt;
    if (!published || !video.id) continue;
    const hourText = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone }).format(new Date(published));
    const hour = Number(hourText);
    const values = buckets.get(hour) ?? [];
    values.push(viewsByVideo.get(video.id) ?? 0);
    buckets.set(hour, values);
  }
  const recommendations = [...buckets.entries()].map(([hour, values]) => ({ hour, medianViews: values.sort((a,b)=>a-b)[Math.floor(values.length/2)], videos: values.length })).filter(x=>x.videos>=2).sort((a,b)=>b.medianViews-a.medianViews).slice(0,3).map(x=>({ ...x, localTime: `${String(x.hour).padStart(2,"0")}:00` }));
  return { timeZone, sampleSize: ids.length, recommendations, method: "Compares median lifetime views for your recent uploads by their local publication hour. This is a directional estimate, not YouTube's private 'When your viewers are on YouTube' heatmap; lifetime views can be affected by video age and topic.", message: recommendations.length ? "Best historical upload-hour windows for this channel." : "Not enough uploads in repeated hour buckets yet; use YouTube Studio's Audience report as the stronger signal." };
}
