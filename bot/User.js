
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  userId: {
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
    enum: ["connected", "disconnected", "pending"],
    default: "disconnected"
  },

  createdAt: {
    type: Date,
    default: Date.now
  },

  groups: [{
    type: String
  }]
});

module.exports = mongoose.model("User", userSchema);
