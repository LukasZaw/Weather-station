CREATE TABLE IF NOT EXISTS mq135_data (
  id serial PRIMARY KEY,
  air_quality_index real NOT NULL,
  timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);