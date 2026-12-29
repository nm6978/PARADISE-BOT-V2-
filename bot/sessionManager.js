
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const pino = require("pino");

const {
  default: makeWASocket,
  BufferJSON,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const sessions = new Map();

const SESSION_DIR = path.join(__dirname, "sessions");
const ENCRYPTION_KEY = process.env.SESSION_ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || !/^[a-f0-9]{64}$/i.test(ENCRYPTION_KEY)) {
  throw new Error("A valid SESSION_ENCRYPTION_KEY is required.");
}

fs.mkdirSync(SESSION_DIR, { recursive: true });

function getSessionFile(userId) {
  const id = crypto
    .createHash("sha256")
    .update(String(userId))
    .digest("hex");

  return path.join(SESSION_DIR, `${id}.enc`);
}

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    Buffer.from(ENCRYPTION_KEY, "hex"),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final()
  ]);

  return JSON.stringify({
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: encrypted.toString("base64")
  });
}

function decrypt(text) {
  const saved = JSON.parse(text);

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    Buffer.from(ENCRYPTION_KEY, "hex"),
    Buffer.from(saved.iv, "base64")
  );

  decipher.setAuthTag(Buffer.from(saved.tag, "base64"));

  return Buffer.concat([
    decipher.update(Buffer.from(saved.data, "base64")),
    decipher.final()
  ]).toString("utf8");
}

function loadAuth(userId) {
  const file = getSessionFile(userId);

  let data = { creds: null, keys: {} };

  if (fs.existsSync(file)) {
    data = JSON.parse(
      decrypt(fs.readFileSync(file, "utf8")),
      BufferJSON.reviver
    );
  }

  const save = () => {
    const json = JSON.stringify(data, BufferJSON.replacer);
    const temporaryFile = `${file}.tmp`;

    fs.writeFileSync(temporaryFile, encrypt(json), {
      mode: 0o600
    });

    fs.renameSync(temporaryFile, file);
  };

  const keys = {
    get: async (type, ids) => {
      const result = {};

      for (const id of ids) {
        result[id] = data.keys[type]?.[id] || null;
      }

      return result;
    },

    set: async (values) => {
      for (const type of Object.keys(values)) {
        data.keys[type] ||= {};

        for (const id of Object.keys(values[type])) {
          const value = values[type][id];

          if (value === null) {
            delete data.keys[type][id];
          } else {
            data.keys[type][id] = value;
          }
        }
      }

      save();
    }
  };

  return {
    state: {
      creds: data.creds,
      keys
    },
    saveCreds: async () => save()
  };
}

async function createSession(userId, phoneNumber) {
  if (!userId || !phoneNumber) {
    throw new Error("User ID and phone number are required.");
  }

  const number = String(phoneNumber).replace(/\D/g, "");

  if (!/^\d{10,15}$/.test(number)) {
    throw new Error("Enter a valid phone number with country code.");
  }

  const existing = sessions.get(userId);

  if (existing?.socket) {
    if (existing.status === "connected") {
      throw new Error("This user already has a connected WhatsApp account.");
    }

    if (existing.status === "pairing") {
      throw new Error("A pairing request is already in progress.");
    }
  }

  const auth = loadAuth(userId);

  const socket = makeWASocket({
    auth: auth.state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    markOnlineOnConnect: false
  });

  const session = {
    userId,
    phoneNumber: number,
    socket,
    status: "pairing",
    pairingCode: null,
    createdAt: new Date().toISOString()
  };

  sessions.set(userId, session);

  socket.ev.on("creds.update", auth.saveCreds);
  const { handleMessage } = require("./messageHandler");

socket.ev.on("messages.upsert", async ({ messages }) => {
  for (const message of messages) {
    await handleMessage(socket, message);
  }
});

  socket.ev.on("connection.update", (update) => {
    if (update.connection === "open") {
      session.status = "connected";
      session.pairingCode = null;
    }

    if (update.connection === "close") {
      const statusCode =
        update.lastDisconnect?.error?.output?.statusCode;

      session.status = "disconnected";

      if (statusCode === DisconnectReason.loggedOut) {
        sessions.delete(userId);
      }
    }
  });

  try {
    if (auth.state.creds.registered) {
      throw new Error("This user already has a saved WhatsApp connection.");
    }

    await new Promise(resolve => setTimeout(resolve, 1500));

    const code = await socket.requestPairingCode(number);

    session.pairingCode = code;

    return {
      userId,
      phoneNumber: number,
      pairingCode: code,
      status: session.status
    };
  } catch (error) {
    socket.end(error);
    sessions.delete(userId);
    throw error;
  }
}

function getSession(userId) {
  const session = sessions.get(userId);

  if (!session) return null;

  return {
    userId: session.userId,
    phoneNumber: session.phoneNumber,
    status: session.status,
    pairingCode: session.pairingCode,
    createdAt: session.createdAt
  };
}

function removeSession(userId) {
  const session = sessions.get(userId);

  if (session?.socket) {
    session.socket.end();
  }

  sessions.delete(userId);
  return true;
}

function getSessionCount() {
  return sessions.size;
}

module.exports = {
  createSession,
  getSession,
  removeSession,
  getSessionCount
};
