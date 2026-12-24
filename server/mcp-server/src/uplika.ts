import type { Express, Request, Response } from "express";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const API_BASE = (process.env.UPLIKA_API_BASE_URL || "https://api.uplika.com").replace(/\/$/, "");
const MAX_VIDEO_BYTES = 1024 * 1024 * 1024;
type Json = Record<string, any>;
const configured = () => Boolean(process.env.UPLIKA_API_KEY);

export function uplikaStatus() {
  return {
    provider: "Uplika",
    configured: configured(),
    authMode: "Server-side REST API key",
    apiBaseUrl: API_BASE,
    accountIdConfigured: Boolean(process.env.UPLIKA_YOUTUBE_ACCOUNT_ID),
    workspaceIdConfigured: Boolean(process.env.UPLIKA_WORKSPACE_ID),
    setupUrl: "https://uplika.com/en/manual/api-keys",
    connectionUrl: "https://uplika.com/dashboard/connections",
    note: configured()
      ? "Uplika API key is present on the server. Channel access is checked when you load the overview."
      : "The ChatGPT Uplika OAuth connection is separate. Add a Uplika REST API key to the server environment; never put it in browser code.",
  };
}

async function request(path: string, init: RequestInit = {}): Promise<Json> {
  const key = process.env.UPLIKA_API_KEY;
  if (!key) throw new Error("Uplika is not configured. Add UPLIKA_API_KEY to the server environment.");

  const headers = new Headers(init.headers);
  headers.set("authorization", "Bearer " + key);

  // API keys scoped to multiple workspaces must identify the target workspace.
  const workspaceId = process.env.UPLIKA_WORKSPACE_ID?.trim();
  if (workspaceId) headers.set("x-uplika-workspace", workspaceId);

  if (init.body && typeof init.body === "string") headers.set("content-type", "application/json");

  const response = await fetch(API_BASE + path, { ...init, headers });
  const raw = await response.text();
  let data: any = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { message: raw };
  }

  if (!response.ok) {
    const detail = data?.message || data?.error || data?.detail;
    throw new Error(String(detail || "Uplika request failed (" + response.status + ")"));
  }
  return data;
}

function list(value: any): any[] {
  if (Array.isArray(value)) return value;
  for (const key of ["accounts", "posts", "items", "data"]) {
    if (Array.isArray(value?.[key])) return value[key];
  }
  return [];
}

async function accounts() {
  return list(await request("/v1/accounts"));
}

async function youtubeAccount() {
  const all = (await accounts()).filter(
    (account) => String(account.platform || "").toLowerCase() === "youtube",
  );
  const preferred = process.env.UPLIKA_YOUTUBE_ACCOUNT_ID;

  if (preferred) {
    const match = all.find((account) => account.id === preferred);
    if (!match) {
      throw new Error("UPLIKA_YOUTUBE_ACCOUNT_ID does not match a YouTube account visible to this API key.");
    }
    return match;
  }

  const active = all.filter((account) => String(account.status || "active") === "active");
  if (!active.length) {
    throw new Error("No active YouTube channel is visible to this Uplika API key. Check its permission and channel connections.");
  }
  if (active.length > 1) {
    throw new Error("Multiple YouTube channels are visible. Set UPLIKA_YOUTUBE_ACCOUNT_ID to choose one.");
  }
  return active[0];
}

async function overview() {
  const channel = await youtubeAccount();
  const query = new URLSearchParams({ accountId: channel.id, limit: "5" });
  const [posts, quota] = await Promise.allSettled([
    request("/v1/channels/posts?" + query),
    request("/v1/channels/quota?accountId=" + encodeURIComponent(channel.id)),
  ]);

  return {
    channel,
    latestUploads: posts.status === "fulfilled" ? list(posts.value) : [],
    postsError: posts.status === "rejected" ? String(posts.reason) : null,
    quota: quota.status === "fulfilled" ? quota.value : null,
    quotaError: quota.status === "rejected" ? String(quota.reason) : null,
    subscriberCount: channel.subscriberCount ?? channel.subscribers ?? null,
    totalViews: channel.viewCount ?? channel.totalViews ?? null,
    metricsNote:
      "Uplika's YouTube connector exposes post views, likes and comments, but not full YouTube Analytics watch-time, impressions or Shorts-specific reports.",
  };
}

async function publishVideo(input: {
  videoPath: string;
  fileName: string;
  contentType: string;
  title: string;
  description: string;
  tags: string[];
  privacyStatus: "private" | "unlisted" | "public";
  publishAt?: string;
}) {
  if (!input.contentType.startsWith("video/")) {
    throw new Error("Choose a supported video file (MP4, MOV or WebM).");
  }
  if (!input.title.trim()) throw new Error("A YouTube title is required.");

  const info = await stat(input.videoPath);
  if (!info.isFile() || info.size < 1 || info.size > MAX_VIDEO_BYTES) {
    throw new Error("Video must be between 1 byte and 1 GB for this Ruka upload route.");
  }

  if (input.publishAt) {
    const at = new Date(input.publishAt).getTime();
    if (!Number.isFinite(at) || at < Date.now() + 10 * 60 * 1000) {
      throw new Error("Choose a schedule at least 10 minutes in the future.");
    }
    if (at > Date.now() + 365 * 86400000) {
      throw new Error("YouTube scheduling must be within one year.");
    }
  }

  const channel = await youtubeAccount();
  const presign = await request("/v1/media/presign", {
    method: "POST",
    body: JSON.stringify({
      fileName: input.fileName,
      contentType: input.contentType,
      bytes: info.size,
      aiGenerated: true,
    }),
  });

  if (!presign.id || !presign.uploadUrl) {
    throw new Error("Uplika did not return a media upload URL.");
  }

  const stream = Readable.toWeb(createReadStream(input.videoPath)) as unknown as BodyInit;
  const uploaded = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers: { "content-type": presign.contentType || input.contentType },
    body: stream,
    duplex: "half",
  } as RequestInit & { duplex: "half" });

  if (!uploaded.ok) {
    throw new Error("Video transfer to Uplika storage failed (" + uploaded.status + ").");
  }

  await request("/v1/media/" + encodeURIComponent(presign.id) + "/complete", { method: "POST" });

  const youtubeOptions: Json = {
    title: input.title.trim(),
    tags: input.tags,
    privacyStatus: input.publishAt ? "private" : input.privacyStatus,
  };
  if (input.publishAt) youtubeOptions.publishAt = new Date(input.publishAt).toISOString();

  const result = await request("/v1/posts", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: JSON.stringify({
      content: input.description || "",
      accountIds: [channel.id],
      mediaIds: [presign.id],
      options: { youtube: youtubeOptions },
    }),
  });

  return {
    ...result,
    mediaId: presign.id,
    account: {
      id: channel.id,
      name: channel.displayName || channel.name || channel.handle,
    },
    note: "Uplika may return 202 while the video is processing. Check the returned post status before treating it as published.",
  };
}

function metadata(req: Request) {
  const encoded = req.header("x-ruka-metadata");
  if (!encoded) throw new Error("Missing upload metadata.");
  return JSON.parse(Buffer.from(encoded, "base64").toString("utf8")) as any;
}

export function registerUplikaRoutes(app: Express) {
  app.get("/api/uplika/status", (_req, res) => res.json(uplikaStatus()));

  app.get("/api/uplika/accounts", async (_req, res) => {
    try {
      res.json({ accounts: await accounts() });
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "Uplika accounts request failed",
      });
    }
  });

  app.get("/api/uplika/youtube/overview", async (_req, res) => {
    try {
      res.json(await overview());
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "Uplika YouTube overview failed",
      });
    }
  });

  app.get("/api/uplika/posts/:id", async (req, res) => {
    try {
      res.json(await request("/v1/posts/" + encodeURIComponent(req.params.id)));
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "Uplika post lookup failed",
      });
    }
  });

  app.post("/api/uplika/youtube/upload", async (req: Request, res: Response) => {
    let directory = "";
    try {
      if (!configured()) {
        return res.status(503).json({ error: "Add UPLIKA_API_KEY to the server environment first." });
      }

      const length = Number(req.header("content-length") || 0);
      if (length > MAX_VIDEO_BYTES) {
        return res.status(413).json({ error: "Maximum Ruka upload size is 1 GB." });
      }

      const meta = metadata(req);
      const fileName = basename(req.header("x-ruka-filename") || "ruka-video.mp4")
        .replace(/[^a-zA-Z0-9._-]/g, "_");
      const contentType = req.header("content-type") || "application/octet-stream";

      directory = await mkdtemp(join(tmpdir(), "ruka-uplika-"));
      const videoPath = join(directory, fileName);
      await pipeline(req, createWriteStream(videoPath));

      const result = await publishVideo({
        videoPath,
        fileName,
        contentType,
        title: String(meta.title || ""),
        description: String(meta.description || ""),
        tags: Array.isArray(meta.tags) ? meta.tags.map(String).slice(0, 30) : [],
        privacyStatus:
          meta.privacyStatus === "public" || meta.privacyStatus === "unlisted"
            ? meta.privacyStatus
            : "private",
        publishAt: meta.publishAt || undefined,
      });

      res.status(202).json(result);
    } catch (error) {
      res.status(400).json({
        error: error instanceof Error ? error.message : "Uplika video upload failed",
      });
    } finally {
      if (directory) await rm(directory, { recursive: true, force: true }).catch(() => undefined);
    }
  });
}
