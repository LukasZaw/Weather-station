const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/", (req, res) => {
  const { air_quality_index } = req.body;

  if (air_quality_index === undefined) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO mq135_data (air_quality_index) VALUES (?)";
  db.query(query, [air_quality_index], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(200).send("Dane zapisane!");
  });
});

module.exports = router;
