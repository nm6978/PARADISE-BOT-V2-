
const crypto = require("crypto");

const algorithm = "aes-256-gcm";

function getKey() {
  const secret = process.env.SESSION_ENCRYPTION_KEY;

  if (!secret || !/^[a-fA-F0-9]{64}$/.test(secret)) {
    throw new Error("Invalid SESSION_ENCRYPTION_KEY.");
  }

  return Buffer.from(secret, "hex");
}

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    algorithm,
    getKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final()
  ]);

  const tag = cipher.getAuthTag();

  return {
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
    data: encrypted.toString("hex")
  };
}

function decrypt(payload) {
  const decipher = crypto.createDecipheriv(
    algorithm,
    getKey(),
    Buffer.from(payload.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(payload.tag, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(payload.data, "hex")),
    decipher.final()
  ]).toString("utf8");
}

module.exports = { encrypt, decrypt };
