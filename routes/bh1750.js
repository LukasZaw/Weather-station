const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/", (req, res) => {
  const { light_level } = req.body;

  if (typeof light_level !== "number" || isNaN(light_level)) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO bh1750_data (light_level) VALUES (?)";
  db.query(query, [light_level], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(200).send("Dane zapisane!");
  });
});

module.exports = router;
