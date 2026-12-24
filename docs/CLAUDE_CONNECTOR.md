# Claude remote MCP connector

Deploy the shared MCP server to a public HTTPS endpoint ending in `/mcp`. In Claude, open **Settings → Connectors → Add custom connector** (labels may change) and enter the endpoint URL. Authorize the requested tools. Claude and ChatGPT use the same MCP server and database; there is no second data store to synchronize.

For a local development server, use a secure HTTPS tunnel only for temporary testing. Never expose an unauthenticated production server. Configure `NEBULA_API_TOKEN` and use a supported OAuth/authentication method for the remote connector. Connector availability depends on the Claude plan and account controls.
