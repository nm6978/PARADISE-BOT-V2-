
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },

  groupId: {
    type: String,
    required: true
  },

  prefix: {
    type: String,
    default: "."
  },

  welcome: {
    type: Boolean,
    default: true
  },

  goodbye: {
    type: Boolean,
    default: true
  },

  antiLink: {
    type: Boolean,
    default: false
  },

  antiSpam: {
    type: Boolean,
    default: false
  },

  antiBadWord: {
    type: Boolean,
    default: false
  },

  language: {
    type: String,
    default: "en"
  }

}, {
  timestamps: true
});

groupSchema.index(
  { userId: 1, groupId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Group", groupSchema);
