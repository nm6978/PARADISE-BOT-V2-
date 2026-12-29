
const { connectDatabase } = require("../bot/mongo");
const { requireAuth } = require("../bot/auth");
const {
  createPairingRequest
} = require("../bot/pairingManager");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const connected = await connectDatabase();

  if (!connected) {
    return res.status(503).json({
      success: false,
      message: "Database unavailable."
    });
  }

  requireAuth(req, res, () => {
    try {
      const { number } = req.body || {};

      if (!number || !/^\d{10,15}$/.test(number)) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid WhatsApp number."
        });
      }

      const request = createPairingRequest(
        req.user.userId,
        number
      );

      return res.status(200).json({
        success: true,
        message: "Pairing request created.",
        requestId: request.requestId,
        status: request.status
      });

    } catch (error) {
      return res.status(429).json({
        success: false,
        message: error.message
      });
    }
  });
};
