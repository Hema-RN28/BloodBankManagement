const express = require('express');
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  deleteRequest
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRequestCreate,
  validateRequestUpdate,
  validateObjectId
} = require('../middleware/validation');

const router = express.Router();

router.post('/', protect, validateRequestCreate, createRequest);
router.get('/', protect, getRequests);
router.get('/:id', protect, validateObjectId, getRequestById);
router.put('/:id', protect, validateObjectId, validateRequestUpdate, updateRequest);
router.delete('/:id', protect, validateObjectId, deleteRequest);

module.exports = router;
