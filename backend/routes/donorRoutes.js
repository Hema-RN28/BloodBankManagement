const express = require('express');
const {
  createDonor,
  getAllDonors,
  getDonorById,
  getMyProfile,
  updateMyProfile,
  updateDonorById,
  deleteDonor
} = require('../controllers/donorController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const {
  validateDonorCreate,
  validateDonorUpdate,
  validateObjectId
} = require('../middleware/validation');

const router = express.Router();

// Self-service profile routes (must appear before /:id routes)
router.get('/me', protect, getMyProfile);
router.put('/me', protect, validateDonorUpdate, updateMyProfile);

// Donor CRUD routes
router.post('/', protect, validateDonorCreate, createDonor);
router.get('/', protect, adminOnly, getAllDonors);
router.get('/:id', protect, adminOnly, validateObjectId, getDonorById);
router.put('/:id', protect, validateObjectId, validateDonorUpdate, updateDonorById);
router.delete('/:id', protect, adminOnly, validateObjectId, deleteDonor);

module.exports = router;
