const express = require("express");
const db = require("../db");

const router = express.Router();
const verifyApiKey = require("../middleware/verifyApiKey");

router.post("/", verifyApiKey, (req, res) => {
  const { device_id, uptime_ms, free_heap, wifi_rssi } = req.body;

  if (!device_id || typeof device_id !== "string") {
    return res.status(400).send("Niepoprawne device_id!");
  }

  // Validate numeric fields if they are provided
  const nums = [uptime_ms, free_heap, wifi_rssi];
  if (!nums.every((v) => v === undefined || Number.isFinite(Number(v)))) {
    return res.status(400).send("Niepoprawne dane liczbowe!");
  }

  const query = `
    INSERT INTO device_status (device_id, last_seen, uptime_ms, free_heap, wifi_rssi)
    VALUES ($1, NOW(), $2, $3, $4)
    ON CONFLICT (device_id)
    DO UPDATE SET
      last_seen = NOW(),
      uptime_ms = EXCLUDED.uptime_ms,
      free_heap = EXCLUDED.free_heap,
      wifi_rssi = EXCLUDED.wifi_rssi
  `;
  db.query(
    query,
    [
      device_id,
      uptime_ms !== undefined ? Number(uptime_ms) : null,
      free_heap !== undefined ? Number(free_heap) : null,
      wifi_rssi !== undefined ? Number(wifi_rssi) : null,
    ],
    (err) => {
      if (err) {
        console.error("Błąd podczas zapisu statusu urządzenia:", err);
        return res.status(500).send("Błąd serwera!");
      }
      res.status(200).send("Status zapisany!");
    }
  );
});

// Endpoint API zwracający status w JSON
router.get("/api/status", (req, res) => {
  const query = `
    SELECT device_id, last_seen, uptime_ms, free_heap, wifi_rssi
    FROM device_status
    ORDER BY last_seen DESC
    LIMIT 1
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: "Błąd serwera!" });
    if (results.length === 0)
      return res.json({ status: "offline", last_seen: null });

    const lastSeen = new Date(results[0].last_seen);
    const now = new Date();
    const diffMinutes = (now - lastSeen) / (1000 * 60);
    res.json({
      status: diffMinutes < 15 ? "online" : "offline",
      device_id: results[0].device_id,
      last_seen: results[0].last_seen,
      uptime_ms: results[0].uptime_ms,
      free_heap: results[0].free_heap,
      wifi_rssi: results[0].wifi_rssi,
    });
  });
});

module.exports = router;
