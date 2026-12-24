# Persistent database

NEBULA SHOWS now uses SQLite via `better-sqlite3`. The database file defaults to `./data/nebula.sqlite` and can be changed with `NEBULA_DB_PATH`. SQLite creates the directory automatically and enables WAL and foreign keys. Tables: `shows`, `characters`, and `episodes`; character and episode records cascade-delete with their parent show.

Back up the SQLite file and its `-wal`/`-shm` files safely while the app is running, or stop the server before copying. For multi-instance production hosting, move to a managed PostgreSQL database and shared object storage. Protect the API with a strong `NEBULA_API_TOKEN`, HTTPS, per-user authorization, backups and rate limits before exposing it publicly.
