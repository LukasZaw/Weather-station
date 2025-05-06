require("dotenv").config();
const mysql = require("mysql");

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error("Blad polaczenia z baza danych:", err);
  } else {
    console.log("Polaczenie z baza danych nawiazane!");
  }
});

module.exports = db;
