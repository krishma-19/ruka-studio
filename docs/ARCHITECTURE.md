# Architecture

```text
ChatGPT MCP app ─┐
                 ├── HTTPS /mcp ── MCP server ── story services ── storage
Claude connector ┘                    │
                                      └── provider adapters (text/image/video/audio)
Standalone React web studio ── REST /api ┘
```

One shared backend serves ChatGPT and Claude. The web studio uses the same backend through REST. The starter stores records in memory, so restart clears them. Before production add persistent SQLite/PostgreSQL storage, authentication, HTTPS, rate limiting and private asset storage. Media generation is adapter-based and must be connected to a real, licensed provider or local model runtime.

Initial MCP tools: `nebula_create_show`, `nebula_list_shows`, `nebula_get_show`, `nebula_add_character`, `nebula_create_episode`, `nebula_generation_status`.

Next milestones: database and user ownership; provider adapters; ComfyUI workflows; Piper TTS; FFmpeg assembly; job queue with progress/retry/cancel/export.
