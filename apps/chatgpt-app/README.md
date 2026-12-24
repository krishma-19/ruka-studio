# ChatGPT connections for Ruka Studio

Ruka Studio's own MCP server exposes story, character, episode and Instagram tools at your deployed HTTPS endpoint ending in `/mcp`.

For YouTube channel access, Ruka Studio recommends the separate Uplika MCP service:
- Endpoint: `https://api.uplika.com/mcp`
- Auth: OAuth 2.1 in the browser
- Connect your YouTube channel first at https://uplika.com/dashboard/connections

Add Uplika as a custom MCP connector/app in ChatGPT where custom connectors are available, and complete the OAuth approval. The Uplika connector is separate from Ruka Studio's own MCP endpoint; connecting one does not automatically connect the other. You can then ask the agent to use the included YouTube skills with the Uplika tools.

Custom MCP app availability and write permissions depend on your ChatGPT plan/workspace and current product settings. See https://github.com/uplika/uplika-mcp and ../../docs/UPLIKA_INTEGRATION.md.

Never paste Google passwords, OAuth tokens or server secrets into prompts or frontend code.
