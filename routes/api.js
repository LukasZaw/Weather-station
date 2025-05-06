//------ Old database ------
const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/data", (req, res) => {
  const { temperature, humidity, pressure } = req.body;

  if (!temperature || !humidity || !pressure) {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query =
    "INSERT INTO measurements (temperature, humidity, pressure) VALUES (?, ?, ?)";
  db.query(query, [temperature, humidity, pressure], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(200).send("Dane zapisane!");
  });
});

module.exports = router;
