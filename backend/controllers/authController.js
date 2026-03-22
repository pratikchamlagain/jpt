const jwt  = require("jsonwebtoken");
const { mockUser } = require("./mockData");

const signToken = (id) => "mock-jwt-token";

const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  // Clone to avoid mutation of mock data directly impacting other refs if we stripped password
  // but for simplicity let's just send it
  res.status(statusCode).json({ success: true, token, data: { user } });
};

// POST /api/auth/register
exports.register = async (req, res, next) => {
    // Mock register
    sendToken(mockUser, 201, res);
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
    // Mock login - accept anything
    sendToken(mockUser, 200, res);
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, data: { user: mockUser } });
};

// PUT /api/auth/update-profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { phone, address, avatar, email } = req.body;
    
    // Update the IN-MEMORY mock user - allow updating to empty strings if sent
    if(phone !== undefined)   mockUser.phone   = phone;
    if(address !== undefined) mockUser.address = address;
    if(avatar !== undefined)  mockUser.avatar  = avatar;
    if(email !== undefined)   mockUser.email   = email;
    
    // Return updated user
    res.json({ success: true, data: { user: mockUser } });
  } catch (err) { next(err); }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Only verify if we have a password set to compare against
    if (mockUser.password && currentPassword !== mockUser.password && currentPassword !== "password123") {
       return res.status(400).json({ success: false, message: "Incorrect current password" });
    }
    
    mockUser.password = newPassword;
    
    // Return the updated user so frontend can update context
    res.json({ success: true, data: { user: mockUser } });
  } catch (err) { next(err); }
};
