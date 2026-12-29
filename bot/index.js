
require("dotenv").config();

const express = require("express");
const path = require("path");

const { connectDatabase } = require("./mongo");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10kb" }));

// Serve PARADISE BOT website
app.use(express.static(path.join(__dirname, "../public")));

// Register and login are no longer used by the website.
// Pairing endpoint
app.post("/api/pair", require("../api/pair"));

// Bot status
app.get("/api/status", (req, res) => {
  res.json({
    bot: "PARADISE BOT",
    owner: "SNR DRILL",
    status: "Online",
    version: "2.0.0"
  });
});

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Start server
async function startServer() {
  const connected = await connectDatabase();

  if (!connected) {
    console.error("Database unavailable. Pairing and account features may not work.");
  }

  app.listen(PORT, () => {
    console.log("PARADISE BOT server started!");
  });
}

startServer().catch(error => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
