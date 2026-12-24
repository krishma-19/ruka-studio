# Ruka Studio ✦

Open-source AI story and video production workspace with persistent projects, ChatGPT/Claude MCP support, Instagram publishing, and connected YouTube channel workflows.

## YouTube connection (recommended: Uplika)

Ruka Studio recommends [Uplika](https://uplika.com/en) for YouTube account access through its hosted OAuth-enabled MCP server. Connect your channel in the [Uplika dashboard](https://uplika.com/dashboard/connections), then add `https://api.uplika.com/mcp` to the AI client that manages Ruka Studio. See [docs/UPLIKA_INTEGRATION.md](docs/UPLIKA_INTEGRATION.md).

The project also retains an optional direct Google OAuth adapter for self-hosted deployments; see [docs/YOUTUBE_ADAPTER.md](docs/YOUTUBE_ADAPTER.md). Do not configure both paths unless you intentionally want two separate connections.

## Included YouTube agent skills

Eleven individual skill definitions are committed under `skills/youtube/`: channel audit, chapters, comments, edit decisions, title/thumbnail packaging, planning, retention, scripting, SEO, Shorts and viral research. See [skills/README.md](skills/README.md).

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

## Persistent data

Show, character and episode data use SQLite. Back up the database and all OAuth credentials securely. Never commit secrets, token files or private channel data.

## Security, cost and limits

Use HTTPS, strong server authentication, per-user authorization, restricted CORS, rate limits and secure backups before public deployment. Uplika is a third-party service with its own plan limits and privacy policy. YouTube API quotas and AI compute are not unlimited. No software can guarantee zero bugs.

Licensed under MIT.


## YouTube publishing with Uplika

Ruka Studio includes a Uplika-first YouTube Control Center. Configure a server-side `UPLIKA_API_KEY` with `accounts:read`, `posts:read`, and `posts:write` scopes. See [the Uplika integration guide](docs/UPLIKA_INTEGRATION.md). The ChatGPT Uplika OAuth connection is separate from Ruka's REST API key.
