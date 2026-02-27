const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const { protect, authorizeRoles } = require('../middleware/auth.middleware');

router.get('/services', customerController.getServices);

router.use(protect, authorizeRoles('customer'));
router.post('/bookings', customerController.createBooking);
router.get('/bookings', customerController.getMyBookings);
router.put('/bookings/:id/cancel', customerController.cancelBooking);

module.exports = router;