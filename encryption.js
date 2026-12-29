
const crypto = require("crypto");

function getEncryptionKey() {
  const secret = process.env.SESSION_ENCRYPTION_KEY;

  if (!secret || !/^[a-fA-F0-9]{64}$/.test(secret)) {
    throw new Error(
      "SESSION_ENCRYPTION_KEY must be 64 hexadecimal characters."
    );
  }

  return Buffer.from(secret, "hex");
}

function encrypt(text) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    key,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final()
  ]);

  const tag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    tag.toString("hex"),
    encrypted.toString("hex")
  ].join(":");
}

function decrypt(encryptedData) {
  const key = getEncryptionKey();

  const [ivHex, tagHex, dataHex] =
    encryptedData.split(":");

  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Invalid encrypted data.");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final()
  ]);

  return decrypted.toString("utf8");
}

module.exports = {
  encrypt,
  decrypt
};
