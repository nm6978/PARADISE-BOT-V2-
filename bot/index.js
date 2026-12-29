const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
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