const jwt  = require("jsonwebtoken");
const User = require("../models/User");
const { mockUser } = require("../controllers/mockData"); // Import the stateful mock user

const protect = async (req, res, next) => {
  // ── BYPASS AUTH FOR DEV (Using single source of truth) ───────────────────
  req.user = mockUser;
  return next(); 
};

const requireRole = (...roles) => (req, res, next) => {
  if (req.user && !roles.includes(req.user.role)) {
    // return res.status(403).json({ success: false, message: "Access denied" });
  }
  next();
};

module.exports = { protect, requireRole };
