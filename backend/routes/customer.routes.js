
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const {
  getServices,
  createBooking,
  getMyBookings,
  cancelBooking,
  updateProfile,
  changePassword,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} = require('../controllers/customer.controller');

// ─── Public Routes ────────────────────────────────────────────────────────────
// Get all active services - no auth needed
router.get('/services', getServices);

// ─── Protected Routes (Customer only) ────────────────────────────────────────
// Bookings
router.post('/bookings', authenticate, authorize('customer'), createBooking);
router.get('/bookings', authenticate, authorize('customer'), getMyBookings);
router.put('/bookings/:id/cancel', authenticate, authorize('customer'), cancelBooking);

// Profile
router.put(
  '/profile',
  authenticate,
  authorize('customer'),
  upload.single('profile_image'),
  updateProfile
);

// Password
router.put('/change-password', authenticate, authorize('customer'), changePassword);

// Notifications
router.get('/notifications', authenticate, authorize('customer'), getNotifications);
router.put('/notifications/:id/read', authenticate, authorize('customer'), markNotificationRead);
router.put('/notifications/read-all', authenticate, authorize('customer'), markAllNotificationsRead);

module.exports = router;