# Persistent database

NEBULA SHOWS uses SQLite via `better-sqlite3`. When started through the npm workspace scripts, the database defaults to `./data/nebula.sqlite` at the repository root. Set `NEBULA_DB_PATH` to an absolute path or a path relative to the MCP server process working directory. The database directory is created automatically; WAL mode and foreign keys are enabled. Tables: `shows`, `characters`, and `episodes`; child records cascade-delete with their parent show.

Back up the SQLite file and its `-wal`/`-shm` files safely while the app is running, or stop the server before copying. For multi-instance production hosting, move to managed PostgreSQL and shared object storage. Set a strong `NEBULA_API_TOKEN`, use HTTPS, per-user authorization, backups and rate limits before exposing it publicly. The web client is intended for local/personal use until a proper login/session layer is added; never put a server token in frontend code.
