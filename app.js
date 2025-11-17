const express = require("express");
const path = require("path");

const apiRoutes = require("./routes/api");
const dataRoutes = require("./routes/data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API routes first
app.use("/api", apiRoutes);
app.use("/data", dataRoutes);

app.use("/api/ping", require("./routes/ping"));
app.use("/api/bh1750", require("./routes/bh1750"));
app.use("/api/bme280", require("./routes/bme280"));
app.use("/api/mq135", require("./routes/mq135"));
app.use("/api/yl83", require("./routes/yl83"));
app.use("/api/anemometer", require("./routes/anemometer"));

app.use(["/api", "/data"], (req, res) =>
  res.status(404).json({ error: "Not found" })
);

// Serve SPA from client/dist in production, serve legacy public in development
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "client", "dist")));
  // fallback to index.html for client-side routing
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "client", "dist", "index.html"));
  });
} else {
  // local/dev: keep serving public for backwards compatibility
  app.use(express.static(path.join(__dirname, "public")));
}

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
