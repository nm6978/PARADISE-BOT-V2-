
const crypto = require("crypto");

const requests = new Map();

function createPairingRequest(userId, phoneNumber) {
  if (!userId || !phoneNumber) {
    throw new Error("User ID and phone number are required.");
  }

  // Limit repeated requests
  const existing = requests.get(userId);

  if (existing && Date.now() - existing.createdAt < 60000) {
    throw new Error("Please wait before requesting another code.");
  }

  const requestId = crypto.randomUUID();

  const request = {
    requestId,
    userId,
    phoneNumber,
    status: "pending",
    createdAt: Date.now(),
    expiresAt: Date.now() + 5 * 60 * 1000
  };

  requests.set(userId, request);

  return {
    requestId,
    status: request.status,
    expiresAt: request.expiresAt
  };
}

function getPairingRequest(userId) {
  const request = requests.get(userId);

  if (!request) return null;

  if (Date.now() > request.expiresAt) {
    requests.delete(userId);
    return null;
  }

  return {
    requestId: request.requestId,
    status: request.status,
    expiresAt: request.expiresAt
  };
}

function deletePairingRequest(userId) {
  return requests.delete(userId);
}

module.exports = {
  createPairingRequest,
  getPairingRequest,
  deletePairingRequest
};
