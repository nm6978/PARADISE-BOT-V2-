module.exports = (req, res) => {
  res.status(200).json({
    success: true,
    bot: "PARADISE BOT",
    owner: "SNR DRILL",
    version: "2.0.0",
    status: "API is working",
    multiUser: true,
    pairing: "Not connected yet"
  });
};