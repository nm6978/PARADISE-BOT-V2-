
const jwt = require("jsonwebtoken");

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is missing or too short.");
  }

  return secret;
}

function createToken(userId) {
  return jwt.sign(
    { userId },
    getSecret(),
    { expiresIn: "1d" }
  );
}

function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const token = header.slice(7);
    const decoded = jwt.verify(token, getSecret());

    req.user = {
      userId: decoded.userId
    };

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login."
    });
  }
}

module.exports = {
  createToken,
  requireAuth
};
