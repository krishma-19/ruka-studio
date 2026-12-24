# ChatGPT MCP app

The shared server exposes a remote MCP endpoint at `https://YOUR_HOST/mcp`. Add it as a custom MCP app/connector in ChatGPT wherever custom MCP connections are enabled. The server provides `nebula_create_show`, `nebula_list_shows`, `nebula_get_show`, `nebula_add_character`, `nebula_create_episode`, and `nebula_generation_status`.

Set `NEBULA_API_TOKEN` before public deployment. Custom MCP availability and write permissions depend on current ChatGPT plan/workspace controls; this repository does not bypass account restrictions.
