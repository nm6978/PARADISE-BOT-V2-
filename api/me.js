
const { connectDatabase } = require("../bot/mongo");
const { requireAuth } = require("../bot/auth");
const Account = require("../bot/Account");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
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

    requireAuth(req, res, async () => {
      try {
        const account = await Account.findById(
          req.user.userId
        ).select("username email createdAt");

        if (!account) {
          return res.status(404).json({
            success: false,
            message: "Account not found."
          });
        }

        return res.status(200).json({
          success: true,
          user: account
        });

      } catch (error) {
        return res.status(500).json({
          success: false,
          message: "Unable to load profile."
        });
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error."
    });
  }
};
