const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const protect = require('../middleware/authMiddleware');

// Route endpoints protected by default
router.get('/dashboard', protect, reportController.getDashboardStats);
router.get('/sales', protect, reportController.getSalesReport);

module.exports = router;
