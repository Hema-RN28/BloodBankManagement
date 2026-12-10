const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Donor = require('../models/Donor');

/**
 * Signs a JWT token containing the user ID and role.
 */
function generateToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * @desc    Register a new user account ('donor' or 'needed'; never 'admin')
 * @route   POST /api/auth/register (alias: POST /api/auth/signup)
 * @access  Public
 */
const register = async (req, res, next) => {
  let createdUser = null;

  try {
    const { name, email, password, phone, bloodGroup, age, city, role } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Public registration allows 'donor' or 'needed' only (never 'admin')
    const accountRole = role === 'needed' ? 'needed' : 'donor';

    const existingUser = await User.findByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    if (accountRole === 'donor') {
      const existingDonor = await Donor.findByEmail(normalizedEmail);
      if (existingDonor) {
        return res.status(409).json({
          success: false,
          message: 'A donor profile with this email already exists'
        });
      }
    }

    createdUser = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: accountRole
    });

    let donor = null;
    if (accountRole === 'donor') {
      donor = await Donor.create({
        userId: createdUser.id,
        name,
        email: normalizedEmail,
        phone,
        bloodGroup,
        age,
        city
      });
    }

    const token = generateToken(createdUser);

    return res.status(201).json({
      success: true,
      message: accountRole === 'donor' ? 'Donor registered successfully' : 'Account registered successfully',
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role
      },
      ...(donor ? { donor } : {})
    });
  } catch (error) {
    if (createdUser && createdUser.id) {
      await User.deleteById(createdUser.id).catch(() => {});
    }
    next(error);
  }
};

/**
 * @desc    Authenticate user (donor, needed, or admin) and return JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email, { includePassword: true });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await User.matchPassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
};

module.exports = { register, login, getMe };
