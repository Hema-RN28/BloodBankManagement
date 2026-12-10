const express = require('express');
const {
  createInventory,
  getAllInventory,
  getInventoryById,
  updateInventory,
  deleteInventory
} = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const {
  validateInventoryCreate,
  validateInventoryUpdate,
  validateObjectId
} = require('../middleware/validation');

const router = express.Router();

// Public route to check blood availability
router.get('/', getAllInventory);

// Admin-only inventory management routes
router.post('/', protect, adminOnly, validateInventoryCreate, createInventory);
router.get('/:id', protect, adminOnly, validateObjectId, getInventoryById);
router.put('/:id', protect, adminOnly, validateObjectId, validateInventoryUpdate, updateInventory);
router.delete('/:id', protect, adminOnly, validateObjectId, deleteInventory);

module.exports = router;
