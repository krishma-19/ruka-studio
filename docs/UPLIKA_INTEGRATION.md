# Uplika-first YouTube integration

Ruka Studio uses Uplika as its primary YouTube publishing and channel-access provider. The existing direct Google YouTube OAuth adapter remains available as an optional fallback.

## Two separate connections

- **ChatGPT / agent connection:** Uplika's hosted MCP server uses OAuth 2.1 with PKCE at `https://api.uplika.com/mcp`. The client registers itself and you approve it in a browser.
- **Standalone Ruka Studio website:** Ruka's backend calls Uplika's REST API and needs a separate Uplika REST API key. The ChatGPT OAuth connection cannot be copied into Ruka Studio.

See https://uplika.com/en/docs/auth.

## Configure Ruka Studio

1. Connect your YouTube channel in Uplika: https://uplika.com/dashboard/connections.
2. Create a REST API key with only these scopes: `accounts:read`, `posts:read`, and `posts:write`.
3. Set `UPLIKA_API_KEY` in the **server** environment. Never put it in a `VITE_*` variable, frontend code, GitHub, or a committed .env file.
4. If the key can see multiple YouTube channels, set `UPLIKA_YOUTUBE_ACCOUNT_ID`; otherwise Ruka selects the one active YouTube account.
5. Restart the API server and open **YouTube Control** in Ruka Studio.

The API base defaults to `https://api.uplika.com`.

## Ruka endpoints

- `GET /api/uplika/status` — whether a server key is configured (never returns the key).
- `GET /api/uplika/accounts` — channels visible to the key.
- `GET /api/uplika/youtube/overview` — selected channel, latest five channel posts and quota if available.
- `GET /api/uplika/posts/:id` — read the current Uplika publish record.
- `POST /api/uplika/youtube/upload` — stream a video to temporary server storage, upload it through Uplika's presign/PUT/complete flow, then create a YouTube post. Ruka caps this upload route at 1 GB.

The existing `NEBULA_API_TOKEN` middleware protects these routes when configured. For a deployed frontend, set `VITE_API_URL` and, if required by your deployment, `VITE_API_TOKEN` in the web app build environment. Do not put the Uplika key in the frontend.

## Upload and scheduling

Ruka follows Uplika's documented media flow: presign, PUT the video bytes to the signed storage URL, complete the media upload, then POST the YouTube post with `options.youtube.title`. Ruka marks uploaded generated media as AI-generated.

Scheduled videos use `options.youtube.publishAt` with `privacyStatus: "private"`; YouTube makes them public at the selected time. Ruka requires the schedule to be at least 10 minutes in the future and within one year. A 202 response means processing may still be in progress; check the returned status or publishing history before assuming the video is live.

## Limits and analytics

Uplika's current YouTube docs list 5 posts per 24 hours and 20 deletes per 24 hours, plus shared upstream YouTube API budgets. Limits may change; rely on live responses and Uplika documentation. The YouTube connector exposes post views, likes and comments, but not the full YouTube Analytics watch-time, impressions or Shorts-specific reports. Subscriber count and total channel views appear only if Uplika returns them in account metadata.

Sources:
- Authentication: https://uplika.com/en/docs/auth
- YouTube: https://uplika.com/en/docs/youtube
- Posts API: https://uplika.com/en/docs/posts
- Media API: https://uplika.com/en/docs/media

## Safety

The dashboard does not publish in the background. A creator chooses the video, title, visibility and optional schedule, then presses Upload. Scheduled videos are private until their publication time. Keep the Uplika key server-side and revoke it if exposed.
