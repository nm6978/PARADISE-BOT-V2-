
async function handleMessage(sock, message) {
  try {
    if (!message.message || message.key.fromMe) return;

    const chat = message.key.remoteJid;
    const text =
      message.message.conversation ||
      message.message.extendedTextMessage?.text ||
      "";

    if (!text.startsWith(".")) return;

    const command = text.trim().split(/\s+/)[0].toLowerCase();

    if (command === ".ping") {
      await sock.sendMessage(chat, {
        text: "🏓 PARADISE BOT is online!"
      });
    }

    if (command === ".alive") {
      await sock.sendMessage(chat, {
        text: "🔥 PARADISE BOT is alive!\nCreated by SNR DRILL."
      });
    }

    if (command === ".menu" || command === ".help") {
      await sock.sendMessage(chat, {
        text: `🌴 *PARADISE BOT MENU*

⚡ GENERAL
.ping
.alive
.menu
.help

👑 CREATED BY SNR DRILL`
      });
    }

  } catch (error) {
    console.error("Message handler error:", error.message);
  }
}

module.exports = { handleMessage };
