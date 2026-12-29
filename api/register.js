
const { connectDatabase } = require("../bot/mongo");
const { register } = require("../bot/accountManager");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  try {
    await connectDatabase();

    const { username, email, password } = req.body || {};

    const result = await register(
      username,
      email,
      password
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      user: result.user,
      token: result.token
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Registration failed."
    });
  }
};
