-- Pages Functions storage for the editorial API. The original normalized schema
-- remains in place for compatibility and future reporting.
CREATE TABLE IF NOT EXISTS app_articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  category TEXT NOT NULL,
  author_id TEXT NOT NULL,
  published_at TEXT NOT NULL,
  updated_at TEXT,
  data_json TEXT NOT NULL CHECK (json_valid(data_json))
);
CREATE INDEX IF NOT EXISTS idx_app_articles_status_date ON app_articles(status,published_at DESC);
CREATE INDEX IF NOT EXISTS idx_app_articles_category ON app_articles(category);
CREATE INDEX IF NOT EXISTS idx_app_articles_author ON app_articles(author_id);
CREATE TABLE IF NOT EXISTS app_authors (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  data_json TEXT NOT NULL CHECK (json_valid(data_json))
);
CREATE TABLE IF NOT EXISTS app_pipeline_jobs (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  slot INTEGER NOT NULL,
  status TEXT NOT NULL,
  data_json TEXT NOT NULL CHECK (json_valid(data_json))
);
CREATE INDEX IF NOT EXISTS idx_app_pipeline_date ON app_pipeline_jobs(date,slot);
CREATE TABLE IF NOT EXISTS app_publishing_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  data_json TEXT NOT NULL CHECK (json_valid(data_json))
);
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
