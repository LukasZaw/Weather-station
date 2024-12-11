const mysql = require("mysql");

const db = mysql.createConnection({
  host: "fojvtycq53b2f2kx.chr7pe7iynqr.eu-west-1.rds.amazonaws.com",
  user: "cdd7fqnp1wfui1s0",
  password: "h48qi8gvu26m5ixo",
  database: "oq1kzqerwoyd1ut7",
});

db.connect((err) => {
  if (err) {
    console.error("Blad polaczenia z baza danych:", err);
  } else {
    console.log("Polaczenie z baza danych nawiazane!");
  }
});

module.exports = db;
