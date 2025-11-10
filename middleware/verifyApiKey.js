require("dotenv").config();

module.exports = function verifyApiKey(req, res, next) {
  const incoming = req.header("x-api-key");
  if (!incoming) {
    return res.status(401).json({ error: "Brak API key" });
  }
  if (incoming !== process.env.ESP_API_KEY) {
    return res.status(401).json({ error: "Nieprawidłowy API key" });
  }
  next();
};
