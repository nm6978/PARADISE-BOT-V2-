
const Account = require("./Account");
const bcrypt = require("bcryptjs");
const { createToken } = require("./auth");

async function register(username, email, password) {
  email = String(email || "").trim().toLowerCase();
username = String(username || email.split("@")[0]).trim();

  if (!username || !email || !password) {
    throw new Error("All fields are required.");
  }

  if (password.length < 10) {
    throw new Error("Password must contain at least 10 characters.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  const existing = await Account.findOne({
    $or: [{ username }, { email }]
  });

  if (existing) {
    throw new Error("Username or email is already registered.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const account = await Account.create({
    username,
    email,
    passwordHash
  });

  const token = createToken(account._id.toString());

  return {
    user: {
      id: account._id,
      username: account.username,
      email: account.email
    },
    token
  };
}

async function login(email, password) {
  email = String(email || "").trim().toLowerCase();

  const account = await Account.findOne({ email })
    .select("+passwordHash");

  if (!account) {
    throw new Error("Invalid email or password.");
  }

  const valid = await bcrypt.compare(
    password || "",
    account.passwordHash
  );

  if (!valid) {
    throw new Error("Invalid email or password.");
  }

  const token = createToken(account._id.toString());

  return {
    user: {
      id: account._id,
      username: account.username,
      email: account.email
    },
    token
  };
}

module.exports = {
  register,
  login
};
