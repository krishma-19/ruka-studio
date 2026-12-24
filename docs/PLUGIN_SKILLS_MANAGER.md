# Ruka Studio Plugin & Skills Manager

Upload a ZIP containing folders with SKILL.md files. Optional frontmatter fields: name and description. Imported Markdown is stored as instructions in SQLite. Scripts and executables are ignored and never run.

Limits: ZIP 10 MB; 100 files; 5 MB total extracted content; each SKILL.md 512 KB. Absolute paths and dot/dot-dot segments are rejected.

API: GET /api/skills; POST /api/skills/upload (application/zip); PATCH /api/skills/:id with enabled boolean; DELETE /api/skills/:id.

This initial version installs and manages skill instructions; it does not yet automatically inject enabled instructions into generation prompts. A persistent Render disk is needed to retain SQLite data across instance replacement.