const express = require("express");
const db = require("../db");

const router = express.Router();

const { sendOfflineAlert } = require("../statusSender");
const verifyApiKey = require("../middleware/verifyApiKey");

let lastAlertSent = null;

router.post("/", verifyApiKey, (req, res) => {
  const { device_id, uptime_ms, free_heap, wifi_rssi } = req.body;

  if (!device_id || typeof device_id !== "string") {
    return res.status(400).send("Niepoprawne device_id!");
  }

  // Walidacja liczb (opcjonalnie dopuszczamy null)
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

// Endpoint HTML wyświetlający status
router.get("/status", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="pl">
      <head>
        <meta charset="UTF-8" />
        <title>Status ESP8266</title>
        <link rel="stylesheet" href="/style.css" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
      </head>
      <body>
        <nav>
          <ul>
            <li><a href="/index.html">Home</a></li>
            <li><a href="/sensors.html">All Sensors</a></li>
            <li><a href="/chart.html">24h Chart</a></li>
            <li><a href="/ping/status">ESP8266 Status</a></li>
          </ul>
        </nav>
        <h1>Status ESP8266</h1>
        <div id="status-box" style="text-align:center;font-size:1.2em;margin-top:2em;">
          Ładowanie statusu...
        </div>
        <script>
          fetch("/ping/api/status")
            .then(res => res.json())
            .then(data => {
              const box = document.getElementById("status-box");
              if (data.status === "online") {
                box.innerHTML = "<span style='color:green;font-weight:bold;'>ONLINE</span><br>Ostatnio widziany: " + (data.last_seen ? new Date(data.last_seen).toLocaleString("pl-PL") : "-");
              } else {
                box.innerHTML = "<span style='color:red;font-weight:bold;'>OFFLINE</span><br>Ostatnio widziany: " + (data.last_seen ? new Date(data.last_seen).toLocaleString("pl-PL") : "-");
              }
              box.innerHTML += "<br>RSSI: " + (data.wifi_rssi ?? "-") +
                 "<br>Free heap: " + (data.free_heap ?? "-") +
                 "<br>Uptime (s): " + (data.uptime_ms ? Math.floor(data.uptime_ms/1000) : "-");
            })
            .catch(() => {
              document.getElementById("status-box").innerText = "Błąd pobierania statusu!";
            });
        </script>
      </body>
    </html>
  `);
});

function checkDeviceStatusAndSendAlert() {
  const query = `
    SELECT device_id, last_seen
    FROM device_status
    ORDER BY last_seen DESC
    LIMIT 1
  `;
  db.query(query, async (err, results) => {
    if (err) {
      console.error("Błąd serwera przy sprawdzaniu statusu!", err);
      return;
    }
    if (results.length === 0) return;
    const lastSeen = new Date(results[0].last_seen);
    const now = new Date();
    const diff = (now - lastSeen) / (1000 * 60); // minuty
    const status = diff < 15 ? "online" : "offline";

    if (
      status === "offline" &&
      lastAlertSent !== results[0].last_seen.toISOString()
    ) {
      try {
        await sendOfflineAlert(results[0].device_id, results[0].last_seen);
        lastAlertSent = results[0].last_seen.toISOString();
        console.log("Wysłano alert mailowy o offline!");
      } catch (e) {
        console.error("Błąd wysyłania maila:", e);
      }
    }
  });
}

module.exports = router;
