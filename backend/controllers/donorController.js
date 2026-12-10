const Donor = require('../models/Donor');
const User = require('../models/User');

function pickDonorUpdates(body, allowEmailUpdate = false) {
  const updates = {};
  if (body.name !== undefined) updates.name = body.name;
  if (allowEmailUpdate && body.email !== undefined) updates.email = body.email;
  if (body.phone !== undefined) updates.phone = body.phone;
  if (body.bloodGroup !== undefined) updates.bloodGroup = body.bloodGroup;
  if (body.age !== undefined) updates.age = body.age;
  if (body.city !== undefined) updates.city = body.city;
  if (body.isAvailable !== undefined) updates.isAvailable = body.isAvailable;
  if (body.lastDonationDate !== undefined) updates.lastDonationDate = body.lastDonationDate;
  return updates;
}

/**
 * @desc    Create a new donor record (prevents duplicate profile for the same user)
 * @route   POST /api/donors
 * @access  Private (Donor for self, or Admin)
 */
const createDonor = async (req, res, next) => {
  try {
    const { name, email, phone, bloodGroup, age, city, isAvailable, lastDonationDate, user } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const targetUserId = req.user.role === 'admin'
      ? (user !== undefined ? Number(user) : null)
      : req.user.id;

    if (req.user.role === 'admin' && targetUserId) {
      const targetUser = await User.findById(targetUserId);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: 'Referenced user account not found'
        });
      }
    }

    if (targetUserId) {
      const existingUserProfile = await Donor.findByUserId(targetUserId);
      if (existingUserProfile) {
        return res.status(409).json({
          success: false,
          message: 'Duplicate donor profile: this user already has a donor record'
        });
      }
    }

    const existingEmailProfile = await Donor.findByEmail(normalizedEmail);
    if (existingEmailProfile) {
      return res.status(409).json({
        success: false,
        message: 'A donor record with this email already exists'
      });
    }

    const donor = await Donor.create({
      userId: targetUserId,
      name,
      email: normalizedEmail,
      phone,
      bloodGroup,
      age,
      city,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      lastDonationDate: lastDonationDate !== undefined ? lastDonationDate : null
    });

    return res.status(201).json({
      success: true,
      message: 'Donor record created successfully',
      data: donor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all donor records (with optional filters)
 * @route   GET /api/donors
 * @access  Private/Admin
 */
const getAllDonors = async (req, res, next) => {
  try {
    const filters = {};
    if (req.query.bloodGroup) filters.bloodGroup = req.query.bloodGroup;
    if (req.query.city) filters.city = req.query.city;
    if (req.query.isAvailable !== undefined) {
      filters.isAvailable = req.query.isAvailable === 'true';
    }

    const donors = await Donor.findAll(filters);

    return res.status(200).json({
      success: true,
      count: donors.length,
      data: donors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single donor by ID
 * @route   GET /api/donors/:id
 * @access  Private/Admin
 */
const getDonorById = async (req, res, next) => {
  try {
    const donor = await Donor.findById(req.params.id);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor record not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: donor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in donor's own profile
 * @route   GET /api/donors/me
 * @access  Private
 */
const getMyProfile = async (req, res, next) => {
  try {
    const donor = await Donor.findByUserId(req.user.id);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found for the logged-in user'
      });
    }

    return res.status(200).json({
      success: true,
      data: donor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update logged-in donor's own profile
 * @route   PUT /api/donors/me
 * @access  Private
 */
const updateMyProfile = async (req, res, next) => {
  try {
    const donor = await Donor.findByUserId(req.user.id);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found for the logged-in user'
      });
    }

    const updatedDonor = await Donor.updateById(donor.id, pickDonorUpdates(req.body, false));

    return res.status(200).json({
      success: true,
      message: 'Donor profile updated successfully',
      data: updatedDonor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update donor record by ID (Admin can update any; Donor can update only own)
 * @route   PUT /api/donors/:id
 * @access  Private
 */
const updateDonorById = async (req, res, next) => {
  try {
    const donorId = req.params.id;
    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor record not found'
      });
    }

    const isOwner = donor.user && Number(donor.user) === Number(req.user.id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own donor profile.'
      });
    }

    const updatedDonor = await Donor.updateById(
      donorId,
      pickDonorUpdates(req.body, req.user.role === 'admin')
    );

    return res.status(200).json({
      success: true,
      message: 'Donor record updated successfully',
      data: updatedDonor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete donor record by ID
 * @route   DELETE /api/donors/:id
 * @access  Private/Admin
 */
const deleteDonor = async (req, res, next) => {
  try {
    const deleted = await Donor.deleteById(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Donor record not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Donor record deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDonor,
  getAllDonors,
  getDonorById,
  getMyProfile,
  updateMyProfile,
  updateDonorById,
  deleteDonor
};
