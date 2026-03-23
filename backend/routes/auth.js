const express    = require("express");
const router     = express.Router();
const ctrl       = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/register",         ctrl.register);
router.post("/login",            ctrl.login);
router.get ("/me",               protect, ctrl.getMe);
router.put ("/update-profile",   protect, ctrl.updateProfile);
router.put ("/change-password",  protect, ctrl.changePassword);

module.exports = router;
