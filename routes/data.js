const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/all", (req, res) => {
  const query = "SELECT * FROM measurements";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(results);
  });
});

router.get("/latest", (req, res) => {
  const query = "SELECT * FROM measurements ORDER BY id DESC LIMIT 10";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(results); // return JSON
  });
});

router.get("/chart", (req, res) => {
  const query =
    "SELECT FLOOR(id / 20) AS group_id, round(AVG(temperature),2) AS avg_temp, MAX(timestamp) AS time FROM measurements GROUP BY group_id ORDER BY group_id DESC LIMIT 72";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(results); // return JSON
  });
});

module.exports = router;
