CREATE TABLE IF NOT EXISTS device_status (
  device_id text PRIMARY KEY,
  last_seen timestamptz NOT NULL DEFAULT now()
);