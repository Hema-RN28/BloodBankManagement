const mongoose = require('mongoose');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LOW_STOCK_THRESHOLD = 5;
function computeAvailability(unitsAvailable) {
  if (unitsAvailable <= 0) return { isAvailable: false, availabilityStatus: 'Out of Stock' };
  if (unitsAvailable < LOW_STOCK_THRESHOLD) return { isAvailable: true, availabilityStatus: 'Low Stock' };
  return { isAvailable: true, availabilityStatus: 'Available' };
}
const inventorySchema = new mongoose.Schema({
  bloodGroup: { type: String, required: true, unique: true, enum: VALID_BLOOD_GROUPS, uppercase: true, trim: true },
  unitsAvailable: { type: Number, required: true, min: 0, default: 0 },
  isAvailable: { type: Boolean, default: false },
  availabilityStatus: { type: String, enum: ['Available', 'Low Stock', 'Out of Stock'], default: 'Out of Stock' },
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true, versionKey: false });
function formatInventory(row) {
  if (!row) return null;
  return { id: String(row._id), bloodGroup: row.bloodGroup, unitsAvailable: row.unitsAvailable,
    isAvailable: row.isAvailable, availabilityStatus: row.availabilityStatus,
    lastUpdatedBy: row.lastUpdatedBy ? String(row.lastUpdatedBy) : null, createdAt: row.createdAt, updatedAt: row.updatedAt };
}
const Inventory = mongoose.models.BloodInventory || mongoose.model('BloodInventory', inventorySchema);
module.exports = {
  VALID_BLOOD_GROUPS, computeAvailability,
  async findAll() { return (await Inventory.find().sort({ bloodGroup: 1 })).map(formatInventory); },
  async findById(id) { return formatInventory(await Inventory.findById(id)); },
  async findByBloodGroup(bloodGroup) { return formatInventory(await Inventory.findOne({ bloodGroup: bloodGroup.trim().toUpperCase() })); },
  async create({ bloodGroup, unitsAvailable, lastUpdatedBy = null }) {
    const normalizedGroup = bloodGroup.trim().toUpperCase();
    return formatInventory(await Inventory.create({ bloodGroup: normalizedGroup, unitsAvailable, lastUpdatedBy, ...computeAvailability(unitsAvailable) }));
  },
  async updateById(id, { bloodGroup, unitsAvailable, lastUpdatedBy }) {
    const existing = await Inventory.findById(id);
    if (!existing) return null;
    const nextGroup = bloodGroup !== undefined ? bloodGroup.trim().toUpperCase() : existing.bloodGroup;
    const nextUnits = unitsAvailable !== undefined ? unitsAvailable : existing.unitsAvailable;
    return formatInventory(await Inventory.findByIdAndUpdate(id, { $set: { bloodGroup: nextGroup, unitsAvailable: nextUnits, lastUpdatedBy, ...computeAvailability(nextUnits) } }, { new: true, runValidators: true }));
  },
  async deleteById(id) { return (await Inventory.deleteOne({ _id: id })).deletedCount > 0; }
};
