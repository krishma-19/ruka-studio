# NEBULA SHOWS ✦

Open-source story universe builder with a shared MCP backend for ChatGPT and Claude and a responsive standalone web studio.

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

## Structure

- `apps/web-studio` — React + Vite creator interface
- `apps/chatgpt-app` — ChatGPT MCP connection instructions
- `server/mcp-server` — shared MCP server and REST API
- `packages/shared` — shared domain types
- `docs` — architecture and Claude setup

## Current capabilities

Create and list shows, add reusable character profiles, create episode outlines, and inspect configured generation integrations. Data is currently in memory and resets when the server restarts.

## Honest generation policy

This starter does not claim to generate images, video or audio until a real provider adapter is configured. Free/open-source software does not make GPU compute, hosting, storage or bandwidth unlimited or free. Add persistent storage, authentication, HTTPS and rate limiting before public production.

See `docs/ARCHITECTURE.md` and `docs/CLAUDE_CONNECTOR.md`. Licensed under MIT.