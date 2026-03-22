const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");
const { User } = require("../models");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || "dev-secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const toSafeUser = (user) => {
  const u = user.toJSON ? user.toJSON() : user;
  const { password, ...safe } = u;
  return safe;
};

const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  res.status(statusCode).json({ success: true, token, data: { user: toSafeUser(user) } });
};

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "name, email and password are required" });
    }

    const existing = await User.findOne({ where: { email: String(email).toLowerCase() } });
    if (existing) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      _id: randomUUID(),
      name,
      email: String(email).toLowerCase(),
      password: hashed,
      role: "technician",
    });

    sendToken(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await User.findOne({ where: { email: String(email).toLowerCase() } });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.password || "");
    if (!ok) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, data: { user: toSafeUser(req.user) } });
};

// PUT /api/auth/update-profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, avatar, email } = req.body;
    if (name !== undefined) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone;
    if (address !== undefined) req.user.address = address;
    if (avatar !== undefined) req.user.avatar = avatar;
    if (email !== undefined) req.user.email = String(email).toLowerCase();

    await req.user.save();
    res.json({ success: true, data: { user: toSafeUser(req.user) } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const ok = await bcrypt.compare(currentPassword || "", req.user.password || "");
    if (!ok) {
      return res.status(400).json({ success: false, message: "Incorrect current password" });
    }

    req.user.password = await bcrypt.hash(newPassword, 12);
    await req.user.save();

    res.json({ success: true, data: { user: toSafeUser(req.user) } });
  } catch (err) {
    next(err);
  }
};
