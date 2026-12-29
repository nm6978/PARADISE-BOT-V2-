
require("dotenv").config();

const express = require("express");
const path = require("path");

// Initialize Firebase
require("./firebase");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10kb" }));

// Serve PARADISE BOT website
app.use(express.static(path.join(__dirname, "../public")));

// Pairing endpoint
app.post("/api/pair", require("../api/pair"));

// Bot status
app.get("/api/status", (req, res) => {
  res.json({
    bot: "PARADISE BOT",
    owner: "SNR DRILL",
    status: "Online",
    database: "Firebase Realtime Database",
    version: "2.0.0"
  });
});

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Start server
app.listen(PORT, () => {
  console.log("PARADISE BOT server started!");
});
