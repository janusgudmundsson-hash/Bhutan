-- Notendur stjórnborðs
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
  password_hash TEXT    NOT NULL,
  must_change   INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  last_login    TEXT
);

CREATE TABLE sessions (
  token_hash  TEXT    PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  expires_at  TEXT    NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions (user_id);

CREATE TABLE login_attempts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  key         TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_login_attempts ON login_attempts (key, created_at);

-- Breyttur texti síðna (yfirskrifar sjálfgefinn texta í kóða)
CREATE TABLE page_content (
  page        TEXT    NOT NULL,
  lang        TEXT    NOT NULL,
  data        TEXT    NOT NULL,
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_by  TEXT,
  PRIMARY KEY (page, lang)
);

-- Söfn: fréttir, viðburðir, stjórn, áherslusvið
CREATE TABLE items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  collection  TEXT    NOT NULL,
  sort        INTEGER NOT NULL DEFAULT 0,
  published   INTEGER NOT NULL DEFAULT 1,
  data        TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_by  TEXT
);
CREATE INDEX idx_items_collection ON items (collection, sort);

-- Myndir (t.d. af stjórnarmönnum)
CREATE TABLE media (
  id          TEXT    PRIMARY KEY,
  mime        TEXT    NOT NULL,
  data        BLOB    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  created_by  TEXT
);

-- Ýmsar stillingar, t.d. hvaða söfn hafa verið flutt í gagnagrunn
CREATE TABLE meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
