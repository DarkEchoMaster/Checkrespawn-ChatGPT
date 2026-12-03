-- JSON payload columns let Pages Functions preserve the existing typed API records
-- while the relational columns remain available for indexed queries and reporting.
ALTER TABLE articles ADD COLUMN data_json TEXT;
ALTER TABLE authors ADD COLUMN data_json TEXT;
ALTER TABLE pipeline_jobs ADD COLUMN data_json TEXT;
ALTER TABLE publishing_logs ADD COLUMN data_json TEXT;
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
