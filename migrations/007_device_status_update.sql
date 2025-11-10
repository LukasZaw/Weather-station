ALTER TABLE device_status
  ADD COLUMN uptime_ms BIGINT,
  ADD COLUMN free_heap INT,
  ADD COLUMN wifi_rssi INT;