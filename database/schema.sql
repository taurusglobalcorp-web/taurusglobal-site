CREATE TABLE IF NOT EXISTS launch_registry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  email TEXT NOT NULL,
  lang TEXT,
  page TEXT,
  source TEXT,
  client_ts TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_launch_registry_created_at ON launch_registry(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_launch_registry_email ON launch_registry(email);
