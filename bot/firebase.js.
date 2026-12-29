
const admin = require("firebase-admin");

const serviceAccount = require(
  "/etc/secrets/firebase-service-account.json"
);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL:
      "https://paradise-bot-v2-default-rtdb.europe-west1.firebasedatabase.app/"
  });
}

const database = admin.database();

console.log("PARADISE BOT Firebase connected!");

module.exports = { admin, database };
