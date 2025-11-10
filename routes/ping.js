const express = require("express");
const db = require("../db");

const router = express.Router();

const { sendOfflineAlert } = require("../statusSender");
const verifyApiKey = require("../middleware/verifyApiKey");

let lastAlertSent = null;

router.post("/", verifyApiKey, (req, res) => {
  const { device_id } = req.body;

  if (!device_id || typeof device_id !== "string") {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = `
    INSERT INTO device_status (device_id, last_seen)
    VALUES ($1, NOW())
    ON CONFLICT (device_id) DO UPDATE SET last_seen = NOW()
  `;
  db.query(query, [device_id], (err) => {
    if (err) {
      console.error("Błąd podczas zapisu statusu urządzenia:", err);
      return res.status(500).send("Błąd serwera!");
    }
    res.status(200).send("Status zapisany!");
  });
});

// Endpoint API zwracający status w JSON
router.get("/api/status", (req, res) => {
  const query = `
    SELECT device_id, last_seen
    FROM device_status
    ORDER BY last_seen DESC
    LIMIT 1
  `;
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Błąd serwera!" });
    }
    if (results.length === 0) {
      return res.json({ status: "offline", last_seen: null });
    }
    const lastSeen = new Date(results[0].last_seen);
    const now = new Date();
    const diffMinutes = (now - lastSeen) / (1000 * 60); // minuty
    res.json({
      status: diffMinutes < 15 ? "online" : "offline",
      last_seen: results[0].last_seen,
      device_id: results[0].device_id,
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

//setInterval(checkDeviceStatusAndSendAlert, 60 * 1000); // co 60 sekund błąd serwera heroku
/*
2025-06-28T23:04:26.316916+00:00 app[web.1]: Błąd wysyłania maila: Error: connect ECONNREFUSED 127.0.0.1:587
2025-06-28T23:04:26.316936+00:00 app[web.1]:     at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1637:16) {
2025-06-28T23:04:26.316937+00:00 app[web.1]:   errno: -111,
2025-06-28T23:04:26.316938+00:00 app[web.1]:   code: 'ESOCKET',
2025-06-28T23:04:26.316938+00:00 app[web.1]:   syscall: 'connect',
2025-06-28T23:04:26.316938+00:00 app[web.1]:   address: '127.0.0.1',
2025-06-28T23:04:26.316938+00:00 app[web.1]:   port: 587,
2025-06-28T23:04:26.316939+00:00 app[web.1]:   command: 'CONN'
2025-06-28T23:04:26.316939+00:00 app[web.1]: }
*/
module.exports = router;
