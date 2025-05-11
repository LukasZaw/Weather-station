const express = require("express");
const db = require("../db");
const moment = require("moment-timezone");

const router = express.Router();

// Helper do pobierania limitu z query
function getLimit(req, defaultLimit = 100) {
  const limit = parseInt(req.query.limit, 10);
  return limit && limit > 0 && limit <= 10000 ? limit : defaultLimit;
}

// BH1750
router.get("/bh1750", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM bh1750_data ORDER BY id DESC LIMIT ?`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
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

// BME280
router.get("/bme280", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM bme280_data ORDER BY id DESC LIMIT ?`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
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

// MQ135
router.get("/mq135", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM mq135_data ORDER BY id DESC LIMIT ?`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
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

// YL83
router.get("/yl83", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM yl83_data ORDER BY id DESC LIMIT ?`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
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

// Anemometer
router.get("/anemometer", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM anemometer_data ORDER BY id DESC LIMIT ?`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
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

module.exports = router;
