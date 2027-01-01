-- db/schema.sql
-- The ForkCast database. db/index.js runs this file every time the server starts.
-- "IF NOT EXISTS" means: create the table the first time, skip it afterwards.

-- ── Member 2: accounts and categories ─────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,          -- bcrypt hash, never the real password
  created_at    TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT    NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE   -- NULL = one of the 9 defaults
);
