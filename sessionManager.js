const sessions = new Map();

function createSession(userId) {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  if (sessions.has(userId)) {
    return sessions.get(userId);
  }

  const session = {
    userId,
    status: "disconnected",
    createdAt: new Date().toISOString()
  };

  sessions.set(userId, session);

  return session;
}

function getSession(userId) {
  return sessions.get(userId) || null;
}

function removeSession(userId) {
  return sessions.delete(userId);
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