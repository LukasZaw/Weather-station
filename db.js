require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }, // Heroku PG requires SSL
      }
    : {
        host: process.env.PG_HOST || "localhost",
        user: process.env.PG_USER || "postgres",
        password: process.env.PG_PASSWORD || "",
        database: process.env.PG_DATABASE || "postgres",
        port: Number(process.env.PG_PORT || 5432),
      }
);

// Connection test
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to the database:", err);
  } else {
    console.log("Connected to the database successfully.");
  }
  release && release();
});

// Maintain compatible API with mysql: db.query(sql, params, cb) -> cb(err, rows)
module.exports = {
  query: (text, params, cb) => {
    // allows calling db.query(sql, cb) without params
    if (typeof params === "function") {
      cb = params;
      params = [];
    }
    pool.query(text, params, (err, res) => cb && cb(err, res ? res.rows : []));
  },
  pool,
};
