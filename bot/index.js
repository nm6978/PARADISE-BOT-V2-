
require("dotenv").config();

const express = require("express");
const path = require("path");
const jwt = require("jsonwebtoken");

const { connectDatabase } = require("./mongo");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in first."
    });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId =
      decoded.id ||
      decoded.userId ||
      decoded._id ||
      decoded.sub;

    if (!userId) {
      throw new Error("Invalid user token.");
    }

    req.user = { id: String(userId) };
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Your login session is invalid. Please log in again."
    });
  }
}

app.post("/api/register", require("../api/register"));
app.post("/api/login", require("../api/login"));

app.post(
  "/api/pair",
  authenticate,
  require("../api/pair")
);

app.get("/api/me", authenticate, require("../api/me"));

app.get("/api/status", (req, res) => {
  res.json({
    bot: "PARADISE BOT",
    owner: "SNR DRILL",
    status: "Online",
    version: "2.0.0"
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

async function startServer() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log("PARADISE BOT server started!");
  });
}

startServer().catch(error => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});

