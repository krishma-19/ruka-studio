# Instagram publishing adapter

The adapter uses Meta's Instagram Graph API for Instagram professional accounts. It supports publishing image posts and Reels from publicly reachable HTTPS media URLs. It does not upload a file from the phone or store media assets.

## Credentials

Set these server-side environment variables (never put them in browser code or commit real values):

- `INSTAGRAM_USER_ID`: Instagram professional account ID
- `INSTAGRAM_ACCESS_TOKEN`: access token with the required Instagram content-publishing permissions
- `META_GRAPH_API_VERSION`: a currently supported Graph API version for your Meta app

The Instagram account must be professional and linked to a Facebook Page; the Meta app must be configured and authorized for the account and content publishing permissions. Exact review/login requirements depend on whether the app is in development or live mode and which accounts use it.

## MCP tools

- `nebula_instagram_status`
- `nebula_instagram_publish_image` with `imageUrl` and optional `caption`
- `nebula_instagram_publish_reel` with `videoUrl` and optional `caption`

## REST endpoints

- `GET /api/instagram/status`
- `POST /api/instagram/publish/image` JSON `{ "imageUrl": "https://...", "caption": "..." }`
- `POST /api/instagram/publish/reel` JSON `{ "videoUrl": "https://...", "caption": "..." }`

Reel publishing waits for Meta to finish processing its media container before publishing. Instagram API limits, media requirements, permissions, and account eligibility still apply. This is a publishing integration, not a promise of free Instagram reach or automated growth.
