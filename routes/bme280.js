const express = require("express");
const db = require("../db");
const verifyApiKey = require("../middleware/verifyApiKey");

const router = express.Router();

router.post("/", verifyApiKey, (req, res) => {
  const t = Number(req.body.temperature);
  const h = Number(req.body.humidity);
  const p = Number(req.body.pressure);

  if (![t, h, p].every(Number.isFinite)) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query =
    "INSERT INTO bme280_data (temperature, humidity, pressure) VALUES ($1, $2, $3)";
  db.query(query, [t, h, p], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(201).send("Dane zapisane!");
  });
});

module.exports = router;
