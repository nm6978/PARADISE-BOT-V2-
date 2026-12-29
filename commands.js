
const config = require("./config");
const groupSettings = require("./groupSettings");

function handleCommand(command, groupId, sender) {
  const settings = groupSettings.getGroup(groupId);

  const prefix = settings.prefix;

  if (!command.startsWith(prefix)) {
    return null;
  }

  const args = command.slice(prefix.length).trim().split(/\s+/);
  const name = args.shift().toLowerCase();

  switch (name) {
    case "ping":
      return "🏓 Pong! PARADISE BOT is alive!";

    case "alive":
      return "🤖 PARADISE BOT is online and ready!";

    case "owner":
      return `👑 Owner: ${config.OWNER_NAME}\n📱 ${config.OWNER_NUMBER}`;

    case "info":
      return `🤖 ${config.BOT_NAME}\n👑 Created by ${config.OWNER_NAME}`;

    case "menu":
    case "help":
      return `
╭━━━『 PARADISE BOT 』
┃
┃ 👑 Owner: SNR DRILL
┃
┃ GENERAL
┃ .ping
┃ .alive
┃ .owner
┃ .info
┃ .rules
┃ .groupinfo
┃
┃ MODERATION
┃ .warn
┃ .warnings
┃ .kick
┃ .promote
┃ .demote
┃
┃ PROTECTION
┃ .antilink
┃ .antispam
┃ .antibadword
┃
┃ GROUP SETTINGS
┃ .welcome
┃ .goodbye
┃ .setprefix
┃
╰━━━━━━━━━━━━
      `;

    default:
      return "❌ Unknown command. Type " + prefix + "menu";
  }
}

module.exports = { handleCommand };
