# Deploy Ruka Studio backend on Render

This repository is a Node.js/npm workspaces monorepo. The backend package is
`server/mcp-server`; keep the service root at the repository root so npm can
resolve the local `@nebula/shared` workspace package.

## Blueprint

The root `render.yaml` defines a Node web service named `ruka-studio-api`
in Singapore. It installs the monorepo dependencies, builds the MCP/API
backend workspace, starts that workspace, and uses the existing `/health`
endpoint for Render health checks.

## Deploy

1. Sign in at https://dashboard.render.com/.
2. Choose **New +** → **Blueprint**.
3. Connect the GitHub account that owns `krishma-19/ruka-studio`.
4. Select this repository and the `main` branch.
5. Review the Blueprint service. Keep the repository root as the service root.
6. When Render asks for `NEBULA_API_TOKEN`, create a long random value and
   enter it directly in Render. Do not commit it or paste it into chat.
7. Deploy the Blueprint and wait for the first deploy to finish.
8. Copy the service URL, then test `https://YOUR-SERVICE.onrender.com/health`.
   A healthy response contains `ok: true`.

## Server environment variables

Set these under the Render service → **Environment**:

| Variable | Value |
| --- | --- |
| `NEBULA_API_TOKEN` | A long, unique random secret; required to protect API routes |
| `UPLIKA_API_BASE_URL` | `https://api.uplika.com` |
| `UPLIKA_API_KEY` | Your Uplika Read & write API key; add after creating it in Uplika |
| `UPLIKA_WORKSPACE_ID` | Optional; only when the API key spans multiple workspaces |
| `UPLIKA_YOUTUBE_ACCOUNT_ID` | Optional; only when multiple YouTube accounts are visible |

The `NEBULA_API_TOKEN` and `UPLIKA_API_KEY` values must be entered in
Render's secret environment editor, never in GitHub, frontend variables, or
source files. The browser-side app must later be configured with the matching
`VITE_API_URL` and `VITE_API_TOKEN`; never expose the Uplika key to the browser.

## Important storage limitation

The initial Blueprint uses Render's free web-service plan. The current backend
stores show, character, and episode data in SQLite at `data/nebula.sqlite`.
Render's free service filesystem is ephemeral, so local SQLite data can be lost
when the service is redeployed or restarted. Use this free deployment for
initial connectivity testing only. Before storing important projects, move the
database to a persistent managed database or use a paid Render service with a
persistent disk and configure `NEBULA_DB_PATH` to a file under its mount path.

## Uplika connection test

After adding `UPLIKA_API_KEY`, save the environment changes and let Render
restart the service. Check:

- `/api/uplika/status` reports `configured: true`.
- `/api/uplika/accounts` returns the accounts visible to the key.

For protected API routes, send `Authorization: Bearer <NEBULA_API_TOKEN>`.
Do not include either secret in screenshots, logs, public issues, or commits.

## Current scope

This Blueprint deploys the existing backend only. It does not deploy the Vite
web frontend, create Uplika credentials, connect a YouTube account, or run
video-generation models. Those are separate setup steps.
