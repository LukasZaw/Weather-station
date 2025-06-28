const express = require("express");
const db = require("../db");

const router = express.Router();

router.post("/", (req, res) => {
  const { device_id } = req.body;

  if (!device_id || typeof device_id !== "string") {
    return res.status(400).send("Niepoprawne dane!");
  }

  const query = `
    INSERT INTO device_status (device_id, last_seen)
    VALUES (?, NOW())
    ON DUPLICATE KEY UPDATE last_seen = NOW()
  `;
  db.query(query, [device_id], (err) => {
    if (err) {
      console.error("Błąd podczas zapisu statusu urządzenia:", err);
      return res.status(500).send("Błąd serwera!");
    }
    res.status(200).send("Status zapisany!");
  });
});

module.exports = router;
