const BloodRequest = require('../models/BloodRequest');

/**
 * @desc    Create a blood request
 * @route   POST /api/requests
 * @access  Private
 */
const createRequest = async (req, res, next) => {
  try {
    const { patientName, bloodGroup, unitsRequired, hospital, city, phone, urgency } = req.body;

    const bloodRequest = await BloodRequest.create({
      userId: req.user.id,
      patientName,
      bloodGroup,
      unitsRequired,
      hospital,
      city,
      phone,
      urgency: urgency || 'Normal'
    });

    return res.status(201).json({
      success: true,
      message: 'Blood request submitted successfully',
      data: bloodRequest
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get blood requests (Admin sees all; users see their own)
 * @route   GET /api/requests
 * @access  Private
 */
const getRequests = async (req, res, next) => {
  try {
    const filters = {};
    if (req.user.role !== 'admin') {
      filters.userId = req.user.id;
    }
    if (req.query.status) {
      filters.status = req.query.status;
    }
    if (req.query.bloodGroup) {
      filters.bloodGroup = req.query.bloodGroup;
    }

    const requests = await BloodRequest.findAll(filters);

    return res.status(200).json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single blood request by ID
 * @route   GET /api/requests/:id
 * @access  Private (Admin or owner)
 */
const getRequestById = async (req, res, next) => {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id);
    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found'
      });
    }

    const isOwner = Number(bloodRequest.user) === Number(req.user.id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own blood requests.'
      });
    }

    return res.status(200).json({
      success: true,
      data: bloodRequest
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a blood request (Owner edits details; Admin can update status too)
 * @route   PUT /api/requests/:id
 * @access  Private (Admin or owner)
 */
const updateRequest = async (req, res, next) => {
  try {
    const requestId = req.params.id;
    const bloodRequest = await BloodRequest.findById(requestId);
    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found'
      });
    }

    const isOwner = Number(bloodRequest.user) === Number(req.user.id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own blood requests.'
      });
    }

    if (req.body.status !== undefined && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can change request status'
      });
    }

    const updated = await BloodRequest.updateById(requestId, req.body);

    return res.status(200).json({
      success: true,
      message: 'Blood request updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a blood request
 * @route   DELETE /api/requests/:id
 * @access  Private (Admin or owner)
 */
const deleteRequest = async (req, res, next) => {
  try {
    const requestId = req.params.id;
    const bloodRequest = await BloodRequest.findById(requestId);
    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found'
      });
    }

    const isOwner = Number(bloodRequest.user) === Number(req.user.id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own blood requests.'
      });
    }

    await BloodRequest.deleteById(requestId);

    return res.status(200).json({
      success: true,
      message: 'Blood request deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  deleteRequest
};
