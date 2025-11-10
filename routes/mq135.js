const express = require("express");
const db = require("../db");
const verifyApiKey = require("../middleware/verifyApiKey");

const router = express.Router();

router.post("/", verifyApiKey, (req, res) => {
  const aqi = Number(req.body.air_quality_index);

  if (!Number.isFinite(aqi)) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO mq135_data (air_quality_index) VALUES ($1)";
  db.query(query, [aqi], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(201).send("Dane zapisane!");
  });
});

module.exports = router;
