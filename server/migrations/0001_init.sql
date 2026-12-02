-- One row per case. Large JSON blobs are fine at prototype scale.
CREATE TABLE cases (
  id TEXT PRIMARY KEY,            -- content hash, so a repeat submission returns the same case
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  status TEXT NOT NULL,           -- running | waiting_approval | following_up | done | failed
  input_text TEXT NOT NULL,       -- redacted
  language TEXT,
  country TEXT,
  record TEXT,                    -- DemandRecord JSON
  verdict TEXT,                   -- Verdict JSON
  explanation TEXT,               -- Explanation JSON
  follow_up_at TEXT,
  cost_usd REAL NOT NULL DEFAULT 0
);
CREATE TABLE evidence (
  case_id TEXT NOT NULL,
  id TEXT NOT NULL,
  kind TEXT NOT NULL,
  finding TEXT NOT NULL,
  weight REAL NOT NULL,
  source TEXT,
  PRIMARY KEY (case_id, id)
);
CREATE TABLE steps (
  case_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL,           -- ok | failed | skipped
  detail TEXT,
  ms INTEGER NOT NULL DEFAULT 0,
  tokens_in INTEGER NOT NULL DEFAULT 0,
  tokens_out INTEGER NOT NULL DEFAULT 0,
  cost_usd REAL NOT NULL DEFAULT 0,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (case_id, name)
);
CREATE TABLE actions (
  case_id TEXT NOT NULL,
  id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target TEXT,
  status TEXT NOT NULL DEFAULT 'pending_approval',
  decided_at TEXT,
  PRIMARY KEY (case_id, id)
);
CREATE TABLE daily_usage (day TEXT PRIMARY KEY, cases INTEGER NOT NULL DEFAULT 0, cost_usd REAL NOT NULL DEFAULT 0);
CREATE INDEX cases_created ON cases(created_at);
