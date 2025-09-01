CREATE TABLE IF NOT EXISTS bme280_data (
  id serial PRIMARY KEY,
  temperature real NOT NULL,
  humidity real NOT NULL,
  pressure real NOT NULL,
  timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);