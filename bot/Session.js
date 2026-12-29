
const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },

  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  phoneNumber: {
  type: String,
  required: true
},

  status: {
    type: String,
    enum: ["pending", "connected", "disconnected"],
    default: "disconnected"
  },

  encryptedCredentials: {
    type: String,
    default: null,
    select: false
  },

  connectedAt: {
    type: Date,
    default: null
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Session", sessionSchema);
