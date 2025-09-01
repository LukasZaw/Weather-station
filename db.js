require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }, // Heroku PG wymaga SSL
      }
    : {
        host: process.env.PG_HOST || "localhost",
        user: process.env.PG_USER || "postgres",
        password: process.env.PG_PASSWORD || "",
        database: process.env.PG_DATABASE || "postgres",
        port: Number(process.env.PG_PORT || 5432),
      }
);

// opcjonalny test połączenia
pool.connect((err, client, release) => {
  if (err) {
    console.error("Błąd połączenia z bazą danych:", err);
  } else {
    console.log("Połączenie z PostgreSQL nawiązane!");
  }
  release && release();
});

// Utrzymaj kompatybilne API z mysql: db.query(sql, params, cb) -> cb(err, rows)
module.exports = {
  query: (text, params, cb) => {
    // pozwala wołać db.query(sql, cb) bez params
    if (typeof params === "function") {
      cb = params;
      params = [];
    }
    pool.query(text, params, (err, res) => cb && cb(err, res ? res.rows : []));
  },
  pool,
};
