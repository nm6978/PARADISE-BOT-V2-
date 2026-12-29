
const { handleCommand } = require("./commands");
const groupSettings = require("./groupSettings");

async function handleIncomingMessage(sock, message) {
  try {
    if (!message.message || message.key.fromMe) {
      return;
    }

    const groupId = message.key.remoteJid;

    if (!groupId) return;

    const sender =
      message.key.participant || groupId;

    const text =
      message.message.conversation ||
      message.message.extendedTextMessage?.text ||
      message.message.imageMessage?.caption ||
      message.message.videoMessage?.caption ||
      "";

    if (!text) return;

    const settings = groupSettings.getGroup(groupId);

    if (!text.startsWith(settings.prefix)) {
      return;
    }

    const reply = handleCommand(
      text,
      groupId,
      sender
    );

    if (!reply) return;

    await sock.sendMessage(
      groupId,
      { text: reply },
      { quoted: message }
    );

  } catch (error) {
    console.error("Message handler error:", error);
  }
}

module.exports = {
  handleIncomingMessage
};
