# NEBULA SHOWS ✦

Open-source story universe builder with one shared MCP server for ChatGPT and Claude, a responsive web studio, SQLite persistence and an optional Instagram publishing adapter.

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

Show, character and episode data are stored in SQLite at `./data/nebula.sqlite` by default. Change `NEBULA_DB_PATH` to choose another path. Data survives server restarts. Back up the database file regularly.

## MCP tools

- `nebula_create_show`, `nebula_list_shows`, `nebula_get_show`
- `nebula_add_character`, `nebula_create_episode`
- `nebula_instagram_status`, `nebula_instagram_publish_image`, `nebula_instagram_publish_reel`
- `nebula_generation_status`

ChatGPT setup: `apps/chatgpt-app/README.md`  
Claude setup: `docs/CLAUDE_CONNECTOR.md`  
Instagram setup: `docs/INSTAGRAM_ADAPTER.md`  
Database details: `docs/DATABASE.md`

## Instagram adapter

Uses Meta's Instagram Graph API for eligible professional accounts. Configure server-side `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN` and `META_GRAPH_API_VERSION`. Posts/reels must already be hosted at publicly accessible HTTPS URLs. Publishing is not available until Meta app permissions and credentials are configured.

## Honest generation policy

This project does not pretend to generate media without a real model/provider adapter. Open-source software does not make GPU compute, hosting, storage, bandwidth or Instagram API access unlimited or free. Configure providers and secure hosting before production.

## Security before public deployment

Set a strong `NEBULA_API_TOKEN`, use HTTPS, add per-user authorization/OAuth, restrict CORS, configure backups and rate limits, and store uploaded media in private object storage. Do not commit `.env` or real tokens.

Licensed under MIT.
