const groups = new Map();

function getGroup(groupId) {
  if (!groups.has(groupId)) {
    groups.set(groupId, {
      prefix: ".",
      welcome: true,
      goodbye: true,
      antiLink: false,
      antiSpam: false,
      antiBadWord: false,
      language: "en"
    });
  }

  return groups.get(groupId);
}

function updateGroup(groupId, settings) {
  const current = getGroup(groupId);

  groups.set(groupId, {
    ...current,
    ...settings
  });

  return groups.get(groupId);
}

function removeGroup(groupId) {
  return groups.delete(groupId);
}

module.exports = {
  getGroup,
  updateGroup,
  removeGroup
};