const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/", (req, res) => {
  const { temperature, humidity, pressure } = req.body;

  if (!temperature || !humidity || !pressure) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query =
    "INSERT INTO bme280_data (temperature, humidity, pressure, timestamp) VALUES (?, ?, ?, CONVERT_TZ(NOW(), 'UTC', 'Europe/Warsaw'))";
  db.query(query, [temperature, humidity, pressure], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(200).send("Dane zapisane!");
  });
});

module.exports = router;
