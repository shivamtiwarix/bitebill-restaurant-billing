const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const protect = require('../middleware/authMiddleware');

// Route endpoints protected by default
router.get('/', protect, menuController.getMenuItems);
router.get('/:id', protect, menuController.getMenuItemById);
router.post('/', protect, menuController.createMenuItem);
router.put('/:id', protect, menuController.updateMenuItem);
router.delete('/:id', protect, menuController.deleteMenuItem);

module.exports = router;
