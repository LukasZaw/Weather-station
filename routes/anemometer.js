const express = require("express");
const db = require("../db");
const verifyApiKey = require("../middleware/verifyApiKey");

const router = express.Router();

router.post("/", verifyApiKey, (req, res) => {
  const { wind_speed } = req.body;

  if (wind_speed === undefined || typeof wind_speed !== "number") {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO anemometer_data (wind_speed) VALUES ($1)";
  db.query(query, [wind_speed], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(201).send("Dane zapisane!");
  });
});

module.exports = router;
