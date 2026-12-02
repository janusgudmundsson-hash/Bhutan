-- Umsóknir um aðild (= félagaskrá þegar staða er 'approved' eða 'paid')
CREATE TABLE applications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  lang        TEXT    NOT NULL,
  type        TEXT    NOT NULL CHECK (type IN ('individual', 'organization')),
  status      TEXT    NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'approved', 'rejected', 'paid', 'resigned')),
  name        TEXT    NOT NULL,           -- einstaklingur eða tengiliður
  email       TEXT    NOT NULL,
  org_name    TEXT,
  country     TEXT,
  newsletter  INTEGER NOT NULL DEFAULT 0,
  data        TEXT    NOT NULL,           -- allir reitir umsóknar sem JSON
  board_note  TEXT,
  decided_by  TEXT
);
CREATE INDEX idx_applications_status ON applications (status, created_at);

-- Fyrirspurnir af „Hafa samband“
CREATE TABLE messages (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  lang        TEXT    NOT NULL,
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL,
  subject     TEXT,
  message     TEXT    NOT NULL,
  handled     INTEGER NOT NULL DEFAULT 0,
  handled_by  TEXT
);
CREATE INDEX idx_messages_handled ON messages (handled, created_at);
