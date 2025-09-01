CREATE TABLE IF NOT EXISTS bh1750_data (
  id serial PRIMARY KEY,
  light_level real NOT NULL,
  timestamp timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);