# Claude remote MCP connectors for Ruka Studio

Ruka Studio's own MCP server can be deployed to a public HTTPS endpoint ending in `/mcp` for show, character, episode and Instagram tools.

For YouTube channel access, add Uplika as a separate custom connector:
1. Connect the channel at https://uplika.com/dashboard/connections.
2. In Claude, open **Settings → Connectors → Add custom connector** (labels can change).
3. Enter `https://api.uplika.com/mcp` and complete the OAuth approval.
4. Confirm the intended YouTube channel is connected before using publish or channel-management tools.

The Uplika connector and Ruka Studio MCP endpoint are separate servers. The included YouTube agent skills are stored in `skills/youtube-agent-skills.zip`; extract them using `python scripts/extract-youtube-skills.py` from the repository root.

Connector availability depends on the Claude plan and account controls. See https://github.com/uplika/uplika-mcp and ../../docs/UPLIKA_INTEGRATION.md.
