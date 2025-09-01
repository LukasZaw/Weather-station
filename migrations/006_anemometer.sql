CREATE TABLE IF NOT EXISTS anemometer_data (
  id serial PRIMARY KEY,
  wind_speed real NOT NULL,
  timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);