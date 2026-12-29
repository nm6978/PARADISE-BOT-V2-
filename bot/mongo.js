
require("dotenv").config();

const mongoose = require("mongoose");

async function connectDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("PARADISE BOT database connected!");
    return true;

  } catch (error) {
    console.error("Database connection failed:", error.message);
    return false;
  }
}

module.exports = { connectDatabase };
