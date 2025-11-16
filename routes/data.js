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

// BME280 - 24h series (or last N hours) ordered ASC for charting
router.get("/bme280/series", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 24;
  if (hours <= 0) hours = 1;
  if (hours > 168) hours = 168;

  // Agregacja co N minut (domyślnie 15) aby ograniczyć ilość punktów do wykresu
  let bucketMinutes = parseInt(req?.query?.bucketMinutes, 10);
  if (!Number.isFinite(bucketMinutes)) bucketMinutes = 15;
  if (bucketMinutes < 1) bucketMinutes = 1;
  if (bucketMinutes > 1440) bucketMinutes = 1440;

  // Grupowanie po koszykach czasowych wyznaczonych przez epoch
  const sql = `
    WITH bucketed AS (
      SELECT
        to_timestamp(
          floor(extract(epoch from timestamp) / ($2 * 60)) * ($2 * 60)
        ) AS bucket_ts,
        temperature
      FROM bme280_data
      WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
    )
    SELECT bucket_ts AS timestamp, ROUND(AVG(temperature)::numeric, 2) AS temperature
    FROM bucketed
    GROUP BY bucket_ts
    ORDER BY bucket_ts ASC
  `;

  db.query(sql, [hours, bucketMinutes], (err, rows) => {
    if (err) {
      console.error("Blad podczas pobierania danych (bme280 series):", err);
      return res.status(500).send("Blad serwera!");
    }
    const data = rows.map((r) => ({
      t: r.timestamp
        ? moment
            .utc(r.timestamp)
            .tz("Europe/Warsaw")
            .format("YYYY-MM-DD HH:mm:ss")
        : null,
      v: Number(r.temperature),
    }));
    res.json({ hours, bucketMinutes, data });
  });
});

// BME280 - temperature stats within last N hours (default 24h)
router.get("/bme280/stats", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 24;
  if (hours <= 0) hours = 1;
  if (hours > 168) hours = 168; // guard to one week

  const sql = `
    SELECT
      (SELECT temperature FROM bme280_data ORDER BY id DESC LIMIT 1) AS current_temp,
      (SELECT timestamp  FROM bme280_data ORDER BY id DESC LIMIT 1) AS current_ts,
      (SELECT temperature FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY temperature ASC, id ASC LIMIT 1) AS min_temp,
      (SELECT timestamp  FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY temperature ASC, id ASC LIMIT 1) AS min_ts,
      (SELECT temperature FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY temperature DESC, id DESC LIMIT 1) AS max_temp,
      (SELECT timestamp  FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY temperature DESC, id DESC LIMIT 1) AS max_ts
  `;

  db.query(sql, [hours], (err, rows) => {
    if (err) {
      console.error("Blad podczas pobierania danych (bme280 stats):", err);
      return res.status(500).send("Blad serwera!");
    }
    const r = rows && rows[0] ? rows[0] : {};
    const fmt = (ts) =>
      ts ? moment.utc(ts).tz("Europe/Warsaw").format("HH:mm") : null;
    const payload = {
      current: {
        temperature: r.current_temp ?? null,
        time: fmt(r.current_ts),
      },
      min: {
        temperature: r.min_temp ?? null,
        time: fmt(r.min_ts),
      },
      max: {
        temperature: r.max_temp ?? null,
        time: fmt(r.max_ts),
      },
      windowHours: hours,
    };
    res.json(payload);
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
