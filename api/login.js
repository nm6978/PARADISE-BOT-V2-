const { connectDatabase } = require("../bot/mongo");
const { login } = require("../bot/accountManager");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {
    const connected = await connectDatabase();

    if (!connected) {
      return res.status(503).json({
        success: false,
        message: "Database unavailable."
      });
    }

    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const result = await login(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: result.token,
      user: result.user
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message
    });
  }
};