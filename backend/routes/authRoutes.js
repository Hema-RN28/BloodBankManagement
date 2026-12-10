const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Public authentication endpoints
router.post('/register', validateRegister, register);
router.post('/signup', validateRegister, register);
router.post('/login', validateLogin, login);

// Current user session endpoint
router.get('/me', protect, getMe);

module.exports = router;
