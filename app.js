const express = require("express");
const bodyParser = require("body-parser");

const moment = require("moment-timezone");
const timestamp = moment().tz("Europe/Warsaw").format();

const apiRoutes = require("./routes/api");
const dataRoutes = require("./routes/data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static("public")); // Public

app.use("/api", apiRoutes); // Routs API
app.use("/data", dataRoutes); // Routs data

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
