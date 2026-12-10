const BloodInventory = require('../models/BloodInventory');

/**
 * @desc    Add a new blood group inventory record
 * @route   POST /api/inventory
 * @access  Private/Admin
 */
const createInventory = async (req, res, next) => {
  try {
    const normalizedGroup = req.body.bloodGroup.trim().toUpperCase();
    const { unitsAvailable } = req.body;

    const existing = await BloodInventory.findByBloodGroup(normalizedGroup);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Inventory record for blood group ${normalizedGroup} already exists. Use PUT to update stock.`
      });
    }

    const inventory = await BloodInventory.create({
      bloodGroup: normalizedGroup,
      unitsAvailable,
      lastUpdatedBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: 'Blood inventory record created successfully',
      data: inventory
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all blood groups and their availability
 * @route   GET /api/inventory
 * @access  Public
 */
const getAllInventory = async (_req, res, next) => {
  try {
    const inventory = await BloodInventory.findAll();

    return res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single blood inventory record by ID
 * @route   GET /api/inventory/:id
 * @access  Private/Admin
 */
const getInventoryById = async (req, res, next) => {
  try {
    const item = await BloodInventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Blood inventory record not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update blood stock (automatically updates availability)
 * @route   PUT /api/inventory/:id
 * @access  Private/Admin
 */
const updateInventory = async (req, res, next) => {
  try {
    const itemId = req.params.id;
    const updatedItem = await BloodInventory.updateById(itemId, {
      bloodGroup: req.body.bloodGroup,
      unitsAvailable: req.body.unitsAvailable,
      lastUpdatedBy: req.user.id
    });

    if (!updatedItem) {
      return res.status(404).json({
        success: false,
        message: 'Blood inventory record not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blood inventory updated successfully',
      data: updatedItem
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a blood inventory record
 * @route   DELETE /api/inventory/:id
 * @access  Private/Admin
 */
const deleteInventory = async (req, res, next) => {
  try {
    const deleted = await BloodInventory.deleteById(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Blood inventory record not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blood inventory record deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInventory,
  getAllInventory,
  getInventoryById,
  updateInventory,
  deleteInventory
};
