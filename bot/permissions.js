
const config = require("./config");

function isOwner(sender) {
  const number = String(sender || "").replace(/\D/g, "");

  return number === config.OWNER_NUMBER;
}

function isGroupAdmin(sender, groupMetadata) {
  if (!sender || !groupMetadata || !groupMetadata.participants) {
    return false;
  }

  const participant = groupMetadata.participants.find(
    member => member.id === sender
  );

  return Boolean(
    participant &&
    (participant.admin === "admin" ||
     participant.admin === "superadmin")
  );
}

function canModerate(sender, groupMetadata) {
  return isOwner(sender) ||
    isGroupAdmin(sender, groupMetadata);
}

module.exports = {
  isOwner,
  isGroupAdmin,
  canModerate
};
