
const { createSession } = require("../bot/sessionManager");

const requests = new Map();

module.exports = async function pair(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  // Only authenticated users may pair their own accounts.
  const userId = req.user?.id || req.user?._id?.toString();

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please log in before pairing your WhatsApp."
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

  const previous = requests.get(userId);

  if (previous && Date.now() - previous > 60000) {
    requests.delete(userId);
  } else if (previous) {
    return res.status(429).json({
      success: false,
      message: "Please wait before requesting another code."
    });
  }

  requests.set(userId, Date.now());

  try {
    const result = await createSession(userId, phoneNumber);

    return res.status(200).json({
      success: true,
      message: "WhatsApp pairing code generated.",
      pairingCode: result.pairingCode,
      phoneNumber: result.phoneNumber,
      status: result.status
    });

  } catch (error) {
    requests.delete(userId);

    return res.status(400).json({
      success: false,
      message: error.message || "Pairing failed."
    });
  }
};

