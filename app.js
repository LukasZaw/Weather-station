const express = require("express");
const bodyParser = require("body-parser");

const apiRoutes = require("./routes/api");
const dataRoutes = require("./routes/data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // Public

app.use("/api", apiRoutes); // Routs API
app.use("/data", dataRoutes); // Routs data
app.use("/api/bh1750", require("./routes/bh1750")); // Routs bh1750
app.use("/api/bme280", require("./routes/bme280")); // Routs bme280

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
