
const { createSession } = require("../bot/sessionManager");

const requests = new Map();

module.exports = async function pair(req, res) {
  const now = Date.now();
  const ip = req.ip || "unknown";

  // Basic rate limiting
  const previous = requests.get(ip);

  if (previous && now - previous < 60000) {
    return res.status(429).json({
      success: false,
      message: "Please wait 60 seconds before requesting another code."
    });
  }

  const phoneNumber = String(req.body?.number || "")
    .replace(/\D/g, "");

  if (!/^\d{10,15}$/.test(phoneNumber)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid number with country code."
    });
  }

  requests.set(ip, now);

  try {
    const result = await createSession(
      `phone_${phoneNumber}`,
      phoneNumber
    );

    return res.status(200).json({
      success: true,
      message: "Pairing code generated.",
      pairingCode: result.pairingCode,
      phoneNumber: result.phoneNumber,
      status: result.status
    });

  } catch (error) {
    requests.delete(ip);

    console.error("Pairing error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Pairing failed."
    });
  }
};
