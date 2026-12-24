# Ruka Studio ✦

Open-source AI story and video production workspace with a shared MCP server for ChatGPT and Claude, a responsive web studio, SQLite persistence, Instagram publishing, and YouTube upload, scheduling and analytics adapters.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cp .env.example .env
npm install
npm run dev
```

Web studio: `http://localhost:5173`  
API health: `http://localhost:8787/health`  
Remote MCP endpoint: `http://localhost:8787/mcp`

## YouTube connection

Ruka Studio uses Google's official YouTube Data API and YouTube Analytics API. Create a Google Cloud project, enable both APIs, configure an OAuth consent screen, create an OAuth 2.0 Web application client, and add this exact redirect URI:

`http://localhost:8787/api/youtube/oauth2callback`

Set `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REDIRECT_URI` in the server environment, then open `http://localhost:8787/api/youtube/auth` and authorize the channel. The refresh token is stored locally in `data/youtube-oauth.json` with restrictive file permissions; keep it private and back it up securely.

API routes:
- `GET /api/youtube/status`
- `GET /api/youtube/auth` and OAuth callback `GET /api/youtube/oauth2callback`
- `POST /api/youtube/upload` with a server-side `videoPath`, title, description, tags and optional future ISO `publishAt`
- `GET /api/youtube/analytics?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
- `GET /api/youtube/recommendations?timeZone=Asia/Kolkata`

For scheduled publishing, the adapter uploads the video as private and sets YouTube's future `publishAt`. The server must remain available long enough to complete uploads; YouTube performs the scheduled public release. The recommendation endpoint compares median lifetime views for recent videos by their local upload hour. It is only a directional estimate and is not access to YouTube Studio's private "When your viewers are on YouTube" heatmap.

## Persistent data

Show, character and episode data are stored in SQLite at `./data/nebula.sqlite` by default. YouTube OAuth tokens are stored separately in `./data/youtube-oauth.json`. Back up both carefully; never commit secrets or token files.

## MCP tools

- `nebula_create_show`, `nebula_list_shows`, `nebula_get_show`
- `nebula_add_character`, `nebula_create_episode`
- `ruka_youtube_status`, `ruka_youtube_upload`, `ruka_youtube_analytics`, `ruka_youtube_upload_recommendations`
- `nebula_instagram_status`, `nebula_instagram_publish_image`, `nebula_instagram_publish_reel`
- `nebula_generation_status`

ChatGPT setup: `apps/chatgpt-app/README.md`  
Claude setup: `docs/CLAUDE_CONNECTOR.md`  
YouTube setup: `docs/YOUTUBE_ADAPTER.md`  
Instagram setup: `docs/INSTAGRAM_ADAPTER.md`  
Database details: `docs/DATABASE.md`

## Security and limits

Use HTTPS for remote deployment, a strong `NEBULA_API_TOKEN`, per-user authorization, restricted CORS, rate limits and secure backups. Never expose Google client secrets, OAuth tokens or server tokens in frontend code. YouTube API quota and AI compute are not unlimited. No software can guarantee zero bugs.

## Honest generation policy

This project does not pretend to generate media without a real model/provider adapter. Open-source software does not make GPU compute, hosting, storage, bandwidth, AI inference or YouTube API access unlimited or free.

Licensed under MIT.
