const express = require("express");
const db = require("../db");
const verifyApiKey = require("../middleware/verifyApiKey");

const router = express.Router();

router.post("/", verifyApiKey, (req, res) => {
  const { is_raining } = req.body;

  if (typeof is_raining !== "boolean") {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = "INSERT INTO yl83_data (is_raining) VALUES ($1)";
  db.query(query, [is_raining], (err) => {
    if (err) {
      console.error("Blad podczas zapisu do bazy:", err);
      return res.status(500).send("Blad serwera!");
    }
    res.status(201).send("Dane zapisane!");
  });
});

module.exports = router;
