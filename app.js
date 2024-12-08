const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql");

const PORT = process.env.PORT || 3000;

//Create connection
const db = mysql.createConnection({
  host: "fojvtycq53b2f2kx.chr7pe7iynqr.eu-west-1.rds.amazonaws.com",
  user: "cdd7fqnp1wfui1s0",
  password: "h48qi8gvu26m5ixo",
  database: "oq1kzqerwoyd1ut7",
});

//Connect
db.connect((err) => {
  if (err) {
    console.error("Blad polaczenia z baza danych:", err);
  } else {
    console.log("Polaczenie z baza danych nawiazane!");
  }
});

const app = express();
app.use(bodyParser.json());

//Create DB
app.get("/createdb", (req, res) => {
  let sql = "CREATE DATABASE node_tutorial";
  db.query(sql, (err, result) => {
    if (err) throw err;
    console.log(result);
    res.send("Database created...");
  });
});

//Create table
app.get("/createtable", (req, res) => {
  let sql =
    "CREATE TABLE measurements (id INT AUTO_INCREMENT PRIMARY KEY, temperature FLOAT NOT NULL, humidity FLOAT NOT NULL, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)";
  db.query(sql, (err, result) => {
    if (err) throw err;
    console.log(result);
    res.send("Table creatred");
  });
});

//Connection test for endpoint
app.get("/", (req, res) => {
  res.send("Working...");
});

//Insert data
app.post("/api/data", (req, res) => {
  const { temperature, humidity } = req.body;

  if (temperature == null || humidity == null) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query =
    "INSERT INTO measurements (temperature, humidity) VALUES (?, ?)";
  db.query(query, [temperature, humidity], (err, result) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(200).send("Dane zapisane!");
  });
});

// Get and display data in HTML
app.get("/data", (req, res) => {
  const query = "SELECT * FROM measurements";

  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }

    // Generate HTML table
    let html = `
      <html>
        <head>
          <title>Measurements Data</title>
        </head>
        <body>
          <h1>Measurements</h1>
          <table border="1">
            <tr>
              <th>ID</th>
              <th>Temperature</th>
              <th>Humidity</th>
              <th>Timestamp</th>
            </tr>
    `;

    results.forEach((row) => {
      // Formatowanie daty i czasu
      const formattedTimestamp = new Date(row.timestamp).toLocaleString(
        "pl-PL",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }
      );

      html += `
        <tr>
          <td>${row.id}</td>
          <td>${row.temperature}</td>
          <td>${row.humidity}</td>
          <td>${formattedTimestamp}</td>
        </tr>
      `;
    });

    html += `
          </table>
        </body>
      </html>
    `;

    res.send(html);
  });
});

//Get latest 10 from database
app.get("/data/latest", (req, res) => {
  const query = "SELECT * FROM measurements ORDER BY id DESC LIMIT 10";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }

    // Generate HTML table
    let html = `
      <html>
        <head>
          <title>Latest Measurements</title>
        </head>
        <body>
          <h1>Latest 10 Measurements</h1>
          <table border="1">
            <tr>
              <th>ID</th>
              <th>Temperature</th>
              <th>Humidity</th>
              <th>Timestamp</th>
            </tr>
    `;

    results.forEach((row) => {
      // Formatowanie daty i czasu
      const formattedTimestamp = new Date(row.timestamp).toLocaleString(
        "pl-PL",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }
      );

      html += `
        <tr>
          <td>${row.id}</td>
          <td>${row.temperature}</td>
          <td>${row.humidity}</td>
          <td>${formattedTimestamp}</td>
        </tr>
      `;
    });

    html += `
          </table>
        </body>
      </html>
    `;

    res.send(html);
  });
});

app.listen(PORT, () => {
  console.log(`Our app is running on port ${PORT}`);
});
