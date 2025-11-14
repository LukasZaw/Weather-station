const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const apiRoutes = require("./routes/api");
const dataRoutes = require("./routes/data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // Public

app.use("/api", apiRoutes); // Routs API
app.use("/data", dataRoutes); // Routs data
app.use("/api/ping", require("./routes/ping")); // Routs ping
app.use("/ping", require("./routes/ping")); // Routs /ping/status

app.use("/api/bh1750", require("./routes/bh1750")); // Routs bh1750
app.use("/api/bme280", require("./routes/bme280")); // Routs bme280
app.use("/api/mq135", require("./routes/mq135")); // Routs mq135
app.use("/api/yl83", require("./routes/yl83")); // Routs yl83
app.use("/api/anemometer", require("./routes/anemometer")); // Routs anemometer

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "client", "dist")));
  // fallback for SPA
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "client", "dist", "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
