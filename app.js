const express = require("express");
const path = require("path");
const helmet = require("helmet");
const {
  globalLimiter,
  apiReadLimiter,
  createSlowdown,
} = require("./middleware/rateLimit");

const dataRoutes = require("./routes/data");

const app = express();
const PORT = process.env.PORT || 3000;

// Heroku proxy
app.set("trust proxy", 1);

app.use(express.json());
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.disable("x-powered-by");
app.set("etag", false);

// Global slowdown + limit
app.use(globalLimiter);
app.use(createSlowdown());

app.use("/data", apiReadLimiter);

// Data and API routes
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

// Serve SPA from client/dist in production
if (process.env.NODE_ENV === "production") {
  const distDir = path.join(__dirname, "client", "dist");
  const indexPath = path.join(distDir, "index.html");

  // Assets
  app.use(express.static(distDir, { index: false }));

  // Known SPA routes
  const spaRoutes = new Set(["/", "/uptime", "/historical"]);

  app.get("*", (req, res) => {
    const normalizedPath =
      req.path.length > 1 && req.path.endsWith("/")
        ? req.path.slice(0, -1)
        : req.path;
    const isKnownSpaRoute = spaRoutes.has(normalizedPath);
    res.status(isKnownSpaRoute ? 200 : 404).sendFile(indexPath);
  });
} else {
  // local/dev only
  app.use(express.static(path.join(__dirname, "public")));
}

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
