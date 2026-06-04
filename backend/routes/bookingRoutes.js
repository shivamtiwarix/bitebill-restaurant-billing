const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const protect = require('../middleware/authMiddleware');

// Route endpoints protected by default
router.get('/', protect, bookingController.getBookings);
router.post('/', protect, bookingController.createBooking);
router.put('/:id', protect, bookingController.updateBookingStatus);
router.delete('/:id', protect, bookingController.deleteBooking);

module.exports = router;
