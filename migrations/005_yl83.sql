CREATE TABLE IF NOT EXISTS yl83_data (
  id serial PRIMARY KEY,
  is_raining boolean NOT NULL,
  timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);