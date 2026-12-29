
const groupSettings = require("./groupSettings");

async function handleGroupUpdate(sock, update) {
  try {
    const { id, participants, action } = update;

    if (!id || !participants) return;

    const settings = groupSettings.getGroup(id);

    if (action === "add" && settings.welcome) {
      for (const participant of participants) {
        await sock.sendMessage(id, {
          text:
            `👋 Welcome to the group!\n\n` +
            `@${participant.split("@")[0]}\n\n` +
            `Welcome to our Paradise! 💙`,
          mentions: [participant]
        });
      }
    }

    if (action === "remove" && settings.goodbye) {
      for (const participant of participants) {
        await sock.sendMessage(id, {
          text:
            `👋 Goodbye!\n\n` +
            `@${participant.split("@")[0]} has left the group.`,
          mentions: [participant]
        });
      }
    }

  } catch (error) {
    console.error("Group event error:", error);
  }
}

module.exports = { handleGroupUpdate };
