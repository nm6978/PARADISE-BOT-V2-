const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// WhatsApp pairing API
app.post("/api/pair", require("../api/pair"));

// Serve the PARADISE BOT website
app.use(express.static(path.join(__dirname, "../public")));

// Bot status API
app.get("/api/status", (req, res) => {
  res.json({
    bot: "PARADISE BOT",
    owner: "SNR DRILL",
    status: "Online",
    version: "2.0.0"
  });
});

app.listen(PORT, () => {
  console.log("PARADISE BOT server started!");
});
