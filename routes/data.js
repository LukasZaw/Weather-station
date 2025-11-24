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

// BME280 - series (ostatnie N godzin) z agregacją co X minut
router.get("/bme280/series", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 24;
  hours = Math.min(Math.max(hours, 1), 168);

  let bucketMinutes = parseInt(req?.query?.bucketMinutes, 10);
  if (!Number.isFinite(bucketMinutes)) bucketMinutes = 15;
  bucketMinutes = Math.min(Math.max(bucketMinutes, 1), 1440);

  const metricRaw = String(req?.query?.metric || "temperature");
  const allowed = {
    temperature: "temperature",
    humidity: "humidity",
    pressure: "pressure",
  };
  const metric = allowed[metricRaw] ? metricRaw : "temperature";
  const col = allowed[metric];

  const sql = `
    WITH bucketed AS (
      SELECT
        to_timestamp(
          floor(extract(epoch from timestamp) / ($2 * 60)) * ($2 * 60)
        ) AS bucket_ts,
        ${col} AS value
      FROM bme280_data
      WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
    )
    SELECT bucket_ts AS timestamp, ROUND(AVG(value)::numeric, 2) AS v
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
      v: Number(r.v),
    }));
    res.json({ metric, hours, bucketMinutes, data });
  });
});

// BME280 - statystyki (curr/min/max) w ostatnim oknie N godzin dla wybranej metryki
router.get("/bme280/stats", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 24;
  hours = Math.min(Math.max(hours, 1), 168);

  const metricRaw = String(req?.query?.metric || "temperature");
  const allowed = {
    temperature: "temperature",
    humidity: "humidity",
    pressure: "pressure",
  };
  const metric = allowed[metricRaw] ? metricRaw : "temperature";
  const col = allowed[metric];

  const sql = `
    SELECT
      (SELECT ${col} FROM bme280_data ORDER BY id DESC LIMIT 1) AS current_val,
      (SELECT timestamp  FROM bme280_data ORDER BY id DESC LIMIT 1) AS current_ts,
      (SELECT ${col} FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY ${col} ASC, id ASC LIMIT 1) AS min_val,
      (SELECT timestamp  FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY ${col} ASC, id ASC LIMIT 1) AS min_ts,
      (SELECT ${col} FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY ${col} DESC, id DESC LIMIT 1) AS max_val,
      (SELECT timestamp  FROM bme280_data WHERE timestamp >= NOW() - $1 * INTERVAL '1 hour'
         ORDER BY ${col} DESC, id DESC LIMIT 1) AS max_ts
  `;

  db.query(sql, [hours], (err, rows) => {
    if (err) {
      console.error("Blad podczas pobierania danych (bme280 stats):", err);
      return res.status(500).send("Blad serwera!");
    }
    const r = rows && rows[0] ? rows[0] : {};
    const fmt = (ts) =>
      ts ? moment.utc(ts).tz("Europe/Warsaw").format("HH:mm") : null;
    res.json({
      metric,
      current: { value: r.current_val ?? null, time: fmt(r.current_ts) },
      min: { value: r.min_val ?? null, time: fmt(r.min_ts) },
      max: { value: r.max_val ?? null, time: fmt(r.max_ts) },
      windowHours: hours,
    });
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

// Daily summary (last N days)
// GET /data/daily-summary?days=5&sunLux=2000
router.get("/daily-summary", (req, res) => {
  let days = parseInt(req?.query?.days, 10);
  if (!Number.isFinite(days)) days = 5;
  days = Math.min(Math.max(days, 1), 14);

  let sunLux = parseInt(req?.query?.sunLux, 10);
  if (!Number.isFinite(sunLux)) sunLux = 2000;

  const sql = `
      WITH bounds AS (
        SELECT CURRENT_DATE AS today
      ),
      days AS (
        SELECT (today - offs) AS day
        FROM bounds, generate_series(0, $1 - 1, 1) AS offs
      ),
      bme AS (
        SELECT timestamp::date AS day,
              temperature, humidity, pressure
        FROM bme280_data
        WHERE timestamp >= NOW() - $1 * INTERVAL '1 day'
      ),
      bme_agg AS (
        SELECT day,
              ROUND(AVG(temperature)::numeric, 2) AS avg_temp,
              ROUND(AVG(humidity)::numeric, 2)    AS avg_hum,
              ROUND(AVG(pressure)::numeric, 2)    AS avg_pres
        FROM bme
        GROUP BY day
      ),
      ane AS (
        SELECT timestamp::date AS day,
              wind_speed
        FROM anemometer_data
        WHERE timestamp >= NOW() - $1 * INTERVAL '1 day'
      ),
      ane_agg AS (
        SELECT day, MAX(wind_speed) AS max_wind
        FROM ane
        GROUP BY day
      ),
      light AS (
        SELECT timestamp::date AS day,
              light_level
        FROM bh1750_data
        WHERE timestamp >= NOW() - $1 * INTERVAL '1 day'
      ),
      light_agg AS (
        SELECT day,
              24.0 * SUM(CASE WHEN light_level >= $2 THEN 1 ELSE 0 END)
                  / NULLIF(COUNT(*), 0) AS sun_hours
        FROM light
        GROUP BY day
      ),
      rain AS (
        SELECT timestamp::date AS day,
              is_raining
        FROM yl83_data
        WHERE timestamp >= NOW() - $1 * INTERVAL '1 day'
      ),
      rain_agg AS (
        SELECT day,
              24.0 * SUM(CASE WHEN is_raining THEN 1 ELSE 0 END)
                  / NULLIF(COUNT(*), 0) AS rain_hours
        FROM rain
        GROUP BY day
      )
  SELECT
        to_char(d.day, 'YYYY-MM-DD')                      AS date,
        ROUND(b.avg_temp::numeric, 1)                     AS avg_temperature,
        ROUND(b.avg_hum::numeric, 1)                      AS avg_humidity,
        ROUND(b.avg_pres::numeric, 1)                     AS avg_pressure,
        ROUND(l.sun_hours::numeric, 2)                    AS sun_hours,
        ROUND(r.rain_hours::numeric, 2)                   AS rain_hours,
        a.max_wind                                        AS max_wind
  FROM days d
  LEFT JOIN bme_agg   b ON b.day = d.day
  LEFT JOIN ane_agg   a ON a.day = d.day
  LEFT JOIN light_agg l ON l.day = d.day
  LEFT JOIN rain_agg  r ON r.day = d.day
  ORDER BY d.day DESC;
  `;

  db.query(sql, [days, sunLux], (err, rows) => {
    if (err) {
      console.error("Blad podczas pobierania danych (daily-summary):", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(rows);
  });
});

// Hourly summary (last N hours)
// GET /data/hourly-summary?hours=5&sunLux=2000
router.get("/hourly-summary", (req, res) => {
  let hours = parseInt(req?.query?.hours, 10);
  if (!Number.isFinite(hours)) hours = 5;
  hours = Math.min(Math.max(hours, 1), 48);

  let sunLux = parseInt(req?.query?.sunLux, 10);
  if (!Number.isFinite(sunLux)) sunLux = 2000;

  const sql = `
      WITH bounds AS (
        SELECT date_trunc('hour', CURRENT_TIMESTAMP) AS now_hour
      ),
      hours AS (
        SELECT now_hour - offs * INTERVAL '1 hour' AS hour
        FROM bounds, generate_series(0, $1 - 1, 1) AS offs
      ),
      bme AS (
        SELECT date_trunc('hour', timestamp) AS hour,
              temperature, humidity, pressure
        FROM bme280_data
        WHERE timestamp >= (SELECT now_hour FROM bounds) - $1 * INTERVAL '1 hour'
      ),
      bme_agg AS (
        SELECT hour,
              ROUND(AVG(temperature)::numeric, 2) AS avg_temp,
              ROUND(AVG(humidity)::numeric, 2)    AS avg_hum,
              ROUND(AVG(pressure)::numeric, 2)    AS avg_pres
        FROM bme
        GROUP BY hour
      ),
      ane AS (
        SELECT date_trunc('hour', timestamp) AS hour,
              wind_speed
        FROM anemometer_data
        WHERE timestamp >= (SELECT now_hour FROM bounds) - $1 * INTERVAL '1 hour'
      ),
      ane_agg AS (
        SELECT hour, MAX(wind_speed) AS max_wind
        FROM ane
        GROUP BY hour
      ),
      light AS (
        SELECT date_trunc('hour', timestamp) AS hour,
              light_level
        FROM bh1750_data
        WHERE timestamp >= (SELECT now_hour FROM bounds) - $1 * INTERVAL '1 hour'
      ),
      light_agg AS (
        SELECT hour,
              1.0 * SUM(CASE WHEN light_level >= $2 THEN 1 ELSE 0 END)
                  / NULLIF(COUNT(*), 0)          AS sun_hours
        FROM light
        GROUP BY hour
      ),
      rain AS (
        SELECT date_trunc('hour', timestamp) AS hour,
              is_raining
        FROM yl83_data
        WHERE timestamp >= (SELECT now_hour FROM bounds) - $1 * INTERVAL '1 hour'
      ),
      rain_agg AS (
        SELECT hour,
              1.0 * SUM(CASE WHEN is_raining THEN 1 ELSE 0 END)
                  / NULLIF(COUNT(*), 0)          AS rain_hours
        FROM rain
        GROUP BY hour
      )
  SELECT
        to_char(h.hour + INTERVAL '1 hour', 'YYYY-MM-DD HH24:00')      AS hour_label,
        ROUND(b.avg_temp::numeric, 1)                AS avg_temperature,
        ROUND(b.avg_hum::numeric, 1)                 AS avg_humidity,
        ROUND(b.avg_pres::numeric, 1)                AS avg_pressure,
        COALESCE(ROUND(l.sun_hours::numeric, 2), 0)  AS sun_hours,
        COALESCE(ROUND(r.rain_hours::numeric, 2), 0) AS rain_hours,
        a.max_wind                                   AS max_wind
  FROM hours h
  LEFT JOIN bme_agg   b ON b.hour = h.hour
  LEFT JOIN ane_agg   a ON a.hour = h.hour
  LEFT JOIN light_agg l ON l.hour = h.hour
  LEFT JOIN rain_agg  r ON r.hour = h.hour
  ORDER BY h.hour DESC;
  `;

  db.query(sql, [hours, sunLux], (err, rows) => {
    if (err) {
      console.error("Blad podczas pobierania danych (hourly-summary):", err);
      return res.status(500).send("Blad serwera!");
    }
    res.json(rows);
  });
});

// System status (ostatnie rekordy wszystkich czujników + wiek)
// GET /data/system-status
router.get("/system-status", async (req, res) => {
  try {
    const q = (sql) =>
      new Promise((resolve, reject) =>
        db.query(sql, (err, rows) => (err ? reject(err) : resolve(rows)))
      );

    const [bme, ane, light, rain] = await Promise.all([
      q(
        `SELECT id, temperature, humidity, pressure, timestamp FROM bme280_data ORDER BY id DESC LIMIT 1`
      ),
      q(
        `SELECT id, wind_speed, timestamp FROM anemometer_data ORDER BY id DESC LIMIT 1`
      ),
      q(
        `SELECT id, light_level, timestamp FROM bh1750_data ORDER BY id DESC LIMIT 1`
      ),
      q(
        `SELECT id, is_raining, timestamp FROM yl83_data ORDER BY id DESC LIMIT 1`
      ),
    ]);

    function fmt(row) {
      if (!row || !row.timestamp) return { timestamp: null, ageMinutes: null };
      const tsUtc = moment.utc(row.timestamp);
      const tsLocal = tsUtc.clone().tz("Europe/Warsaw");
      const ageMin = Math.floor((Date.now() - tsUtc.valueOf()) / 60000);
      return {
        timestamp: tsLocal.format("YYYY-MM-DD HH:mm:ss"),
        ageMinutes: ageMin,
      };
    }

    const payload = {
      bme280: bme[0]
        ? {
            temperature: bme[0].temperature,
            humidity: bme[0].humidity,
            pressure: bme[0].pressure,
            ...fmt(bme[0]),
          }
        : null,
      anemometer: ane[0]
        ? { wind_speed: ane[0].wind_speed, ...fmt(ane[0]) }
        : null,
      bh1750: light[0]
        ? { light_level: light[0].light_level, ...fmt(light[0]) }
        : null,
      yl83: rain[0]
        ? { is_raining: rain[0].is_raining, ...fmt(rain[0]) }
        : null,
      generated_at: moment().tz("Europe/Warsaw").format("YYYY-MM-DD HH:mm:ss"),
    };

    res.json(payload);
  } catch (e) {
    console.error("Blad system-status:", e);
    res.status(500).json({ error: "Blad serwera!" });
  }
});

// Raw series data (bez agregacji)
// GET /data/raw-series?sensor=bme280&metric=temperature&from=2023-01-01T00:00:00Z&to=2023-01-02T00:00:00Z&bucket=15
router.get("/raw-series", (req, res) => {
  const { sensor, metric, from, to, bucket } = req.query;
  if (!sensor || !metric || !from || !to) {
    return res
      .status(400)
      .json({ error: "Brak parametru sensor/metric/from/to" });
  }
  const bucketMin = bucket ? parseInt(bucket, 10) : null;

  // Mapowanie tabel
  const tableMap = {
    bme280: {
      table: "bme280_data",
      cols: {
        temperature: "temperature",
        humidity: "humidity",
        pressure: "pressure",
      },
    },
    anemometer: {
      table: "anemometer_data",
      cols: { wind_speed: "wind_speed" },
    },
    bh1750: { table: "bh1750_data", cols: { light_level: "light_level" } },
    yl83: {
      table: "yl83_data",
      cols: { is_raining: "CASE WHEN is_raining THEN 1 ELSE 0 END" },
    },
  };
  const cfg = tableMap[sensor];
  if (!cfg || !cfg.cols[metric])
    return res.status(400).json({ error: "Nieprawidłowy sensor" });

  const colExpr = cfg.cols[metric];
  const baseWhere = `timestamp BETWEEN $1 AND $2`;

  // Ustal funkcję agregującą (AVG domyślnie, MAX dla prędkości wiatru)
  let aggFunc = "AVG";
  if (sensor === "anemometer" && metric === "wind_speed") {
    aggFunc = "MAX";
  }
  const baseAggregation = `ROUND(${aggFunc}(value)::numeric, 2)::float8 AS v`;

  let sql;
  if (bucketMin) {
    sql = `
      WITH raw AS (
        SELECT timestamp, ${colExpr} AS value
        FROM ${cfg.table}
        WHERE ${baseWhere}
        ORDER BY timestamp ASC
      ),
      bucket AS (
        SELECT
          date_trunc('minute', timestamp) -
          ((EXTRACT(MINUTE FROM timestamp)::int % $3) * INTERVAL '1 minute') AS b_time,
          value
        FROM raw
      )
      SELECT
        to_char(b_time, 'YYYY-MM-DD HH24:MI:SS') AS t,
        ${baseAggregation}
      FROM bucket
      GROUP BY b_time
      ORDER BY b_time ASC;
    `;
  } else {
    sql = `
      SELECT
        to_char(timestamp, 'YYYY-MM-DD HH24:MI:SS') AS t,
        ROUND((${colExpr})::numeric, 2)::float8 AS v
      FROM ${cfg.table}
      WHERE ${baseWhere}
      ORDER BY timestamp ASC;
    `;
  }

  db.query(sql, bucketMin ? [from, to, bucketMin] : [from, to], (err, rows) => {
    if (err) {
      console.error("raw-series error", err);
      return res.status(500).json({ error: "Błąd serwera" });
    }
    res.json({
      sensor,
      metric,
      from,
      to,
      bucket: bucketMin,
      rawCount: rows.length,
      points: rows,
    });
  });
});

module.exports = router;
