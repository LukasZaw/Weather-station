const express = require("express");
const db = require("../db");
const moment = require("moment-timezone");

const router = express.Router();

// Only bh1750 and bme280 data For testing purposes
router.get("/bh1750", (req, res) => {
  const query = "SELECT * FROM bh1750_data";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    // Przelicz timestamp na Europe/Warsaw
    const data = results.map((row) => ({
      ...row,
      timestamp: moment
        .utc(row.timestamp)
        .tz("Europe/Warsaw")
        .format("YYYY-MM-DD HH:mm:ss"),
    }));
    res.json(data);
  });
});
router.get("/bme280", (req, res) => {
  const query = "SELECT * FROM bme280_data";
  db.query(query, (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    // Przelicz timestamp na Europe/Warsaw
    const data = results.map((row) => ({
      ...row,
      timestamp: moment
        .utc(row.timestamp)
        .tz("Europe/Warsaw")
        .format("YYYY-MM-DD HH:mm:ss"),
    }));
    res.json(data);
  });
});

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
