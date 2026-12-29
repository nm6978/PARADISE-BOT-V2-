
const users = new Map();

function registerUser(userId) {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  if (users.has(userId)) {
    return users.get(userId);
  }

  const user = {
    id: userId,
    status: "disconnected",
    createdAt: new Date().toISOString(),
    groups: []
  };

  users.set(userId, user);

  return user;
}

function getUser(userId) {
  return users.get(userId) || null;
}

function updateUser(userId, updates) {
  const user = getUser(userId);

  if (!user) {
    throw new Error("User not found.");
  }

  Object.assign(user, updates);

  return user;
}

function deleteUser(userId) {
  return users.delete(userId);
}

function getTotalUsers() {
  return users.size;
}

module.exports = {
  registerUser,
  getUser,
  updateUser,
  deleteUser,
  getTotalUsers
};
