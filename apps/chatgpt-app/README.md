# ChatGPT MCP app connection

NEBULA SHOWS exposes one shared remote MCP server at `https://YOUR_HOST/mcp`. Once deployed over HTTPS, add that URL as a custom MCP app/connector in ChatGPT in an account/workspace where custom MCP connections are enabled. Choose the available write permissions if prompted. The server exposes show, character, episode and Instagram publishing tools.

For local development, `http://localhost:8787/mcp` is only reachable from your own device; it is not a remote connector URL. Do not publish API tokens in prompts or frontend source. Configure `NEBULA_API_TOKEN` on the server and use a supported authenticated MCP connection flow when available. Custom MCP availability and write permissions depend on the current ChatGPT plan/workspace settings; the repository cannot bypass those restrictions.

See `../../docs/ARCHITECTURE.md` for the shared-server design.
