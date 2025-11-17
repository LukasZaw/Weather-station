const express = require("express");
const db = require("../db");
const verifyApiKey = require("../middleware/verifyApiKey");

const router = express.Router();

router.post("/", verifyApiKey, (req, res) => {
  const light_level = Number(req.body.light_level);

  if (!Number.isFinite(light_level)) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO bh1750_data (light_level) VALUES ($1)";
  db.query(query, [light_level], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(201).send("Dane zapisane!");
  });
});

module.exports = router;
