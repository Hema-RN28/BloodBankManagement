const mongoose = require('mongoose');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const donorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  phone: { type: String, required: true, trim: true },
  bloodGroup: { type: String, required: true, enum: VALID_BLOOD_GROUPS, uppercase: true, trim: true },
  age: { type: Number, required: true, min: 18, max: 65 }, city: { type: String, required: true, trim: true },
  lastDonationDate: { type: Date, default: null }, isAvailable: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });
donorSchema.index({ userId: 1 }, {
  unique: true,
  partialFilterExpression: { userId: { $type: 'objectId' } }
});

function formatDonor(row) {
  if (!row) return null;
  return { id: String(row._id), user: row.userId ? String(row.userId) : null, name: row.name,
    email: row.email, phone: row.phone, bloodGroup: row.bloodGroup, age: row.age, city: row.city,
    lastDonationDate: row.lastDonationDate, isAvailable: row.isAvailable,
    createdAt: row.createdAt, updatedAt: row.updatedAt };
}
const DonorModel = mongoose.models.Donor || mongoose.model('Donor', donorSchema);
module.exports = {
  VALID_BLOOD_GROUPS,
  async findById(id) { return formatDonor(await DonorModel.findById(id)); },
  async findByUserId(userId) { return formatDonor(await DonorModel.findOne({ userId })); },
  async findByEmail(email) { return formatDonor(await DonorModel.findOne({ email: email.trim().toLowerCase() })); },
  async findAll(filters = {}) {
    const query = {};
    if (filters.bloodGroup) query.bloodGroup = filters.bloodGroup.trim().toUpperCase();
    if (filters.city) query.city = new RegExp(`^${filters.city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    if (filters.isAvailable !== undefined) query.isAvailable = Boolean(filters.isAvailable);
    return (await DonorModel.find(query).sort({ _id: -1 })).map(formatDonor);
  },
  async create(fields) {
    return formatDonor(await DonorModel.create({ ...fields, email: fields.email.trim().toLowerCase(), bloodGroup: fields.bloodGroup.trim().toUpperCase() }));
  },
  async updateById(id, updates) {
    const values = { ...updates, updatedAt: new Date() };
    if (values.email !== undefined) values.email = values.email.trim().toLowerCase();
    if (values.bloodGroup !== undefined) values.bloodGroup = values.bloodGroup.trim().toUpperCase();
    return formatDonor(await DonorModel.findByIdAndUpdate(id, { $set: values }, { new: true, runValidators: true }));
  },
  async deleteById(id) { return (await DonorModel.deleteOne({ _id: id })).deletedCount > 0; }
};
