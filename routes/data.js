const express = require("express");
const db = require("../db");
const moment = require("moment-timezone");

const router = express.Router();

// Helper do pobierania limitu z query
function getLimit(req, defaultLimit = 100) {
  const limit = parseInt(req.query.limit, 10);
  return limit && limit > 0 && limit <= 10000 ? limit : defaultLimit;
}

function mapRows(rows) {
  return rows.map((row) => ({
    ...row,
    timestamp: row.timestamp
      ? moment
          .utc(row.timestamp)
          .tz("Europe/Warsaw")
          .format("YYYY-MM-DD HH:mm:ss")
      : null,
  }));
}

// BH1750
router.get("/bh1750", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM bh1750_data ORDER BY id DESC LIMIT $1`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

// BME280
router.get("/bme280", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM bme280_data ORDER BY id DESC LIMIT $1`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

// MQ135
router.get("/mq135", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM mq135_data ORDER BY id DESC LIMIT $1`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

// YL83
router.get("/yl83", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM yl83_data ORDER BY id DESC LIMIT $1`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

// Anemometer
router.get("/anemometer", (req, res) => {
  const limit = getLimit(req);
  const query = `SELECT * FROM anemometer_data ORDER BY id DESC LIMIT $1`;
  db.query(query, [limit], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

// Anemometer - max value from last N hours (default 1h)
router.get("/anemometer/max", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 1;
  if (hours <= 0) hours = 1;
  if (hours > 24) hours = 24; // simple guard

  const query = `
    SELECT id, wind_speed, timestamp
    FROM anemometer_data
    WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
    ORDER BY wind_speed DESC, id DESC
    LIMIT 1
  `;

  db.query(query, [hours], (err, results) => {
    if (err) {
      console.error("Blad podczas pobierania danych (max anemometer):", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(mapRows(results));
  });
});

module.exports = router;
