# YouTube adapter

## OAuth setup

1. Create a project in Google Cloud Console and enable **YouTube Data API v3** and **YouTube Analytics API**.
2. Configure the OAuth consent screen and add the account that owns the channel as a test user while the app is in testing.
3. Create an OAuth 2.0 Client ID of type **Web application**.
4. Add the exact redirect URI from `YOUTUBE_REDIRECT_URI` (local default: `http://localhost:8787/api/youtube/oauth2callback`).
5. Put the client ID, secret and redirect URI in the server's private environment. Never put them in Vite/browser variables.
6. Start the server and visit `/api/youtube/auth`. Sign in with the Google account that owns the channel and approve the requested scopes.

Requested scopes:
- `youtube.upload` — upload and schedule videos.
- `youtube.readonly` — read channel uploads and video metadata.
- `yt-analytics.readonly` — read channel analytics.

Tokens are persisted to `data/youtube-oauth.json`; exclude this file from Git and protect it like a password. For production, use an encrypted secret store and a proper multi-user OAuth/session system.

## Upload and schedule

Call `POST /api/youtube/upload` with JSON containing a path to a video file that exists on the server:

```json
{
  "videoPath": "/absolute/path/to/final-video.mp4",
  "title": "Episode 1",
  "description": "The first episode.",
  "tags": ["series", "episode"],
  "categoryId": "24",
  "publishAt": "2027-01-01T13:30:00Z"
}
```

A future `publishAt` is submitted as a private video with YouTube's scheduled publication timestamp. Without `publishAt`, the adapter defaults to private unless a privacy status is explicitly supplied. Confirm the video and metadata before switching to public publishing.

## Analytics and upload-time estimates

`GET /api/youtube/analytics` returns daily views, estimated minutes watched, subscribers gained, likes and comments for a date range.

`GET /api/youtube/recommendations?timeZone=Asia/Kolkata` compares the connected channel's recent upload hours with historical views. It requires multiple uploads and may be biased by video age, topic and distribution. It does not read the YouTube Studio Audience heatmap; use that report when available for the strongest audience-online signal.

## Limits and safety

YouTube API projects have quota limits, and video uploads consume quota. Google OAuth verification/testing rules may restrict who can authorize an app. YouTube can also restrict API uploads from unverified API projects. Do not promise unlimited uploads or zero-cost unlimited inference. Keep human approval enabled until the workflow has been tested.
