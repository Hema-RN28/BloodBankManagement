const mongoose = require('mongoose');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const requestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientName: { type: String, required: true, trim: true },
  bloodGroup: { type: String, required: true, enum: VALID_BLOOD_GROUPS, uppercase: true, trim: true },
  unitsRequired: { type: Number, required: true, min: 1, max: 20 }, hospital: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true }, phone: { type: String, required: true, trim: true },
  urgency: { type: String, enum: ['Normal', 'Urgent', 'Critical'], default: 'Normal' },
  status: { type: String, enum: ['Pending', 'Approved', 'Fulfilled', 'Rejected'], default: 'Pending' }
}, { timestamps: true, versionKey: false });
function formatRequest(row) {
  if (!row) return null;
  return { id: String(row._id), user: String(row.userId), patientName: row.patientName, bloodGroup: row.bloodGroup,
    unitsRequired: row.unitsRequired, hospital: row.hospital, city: row.city, phone: row.phone,
    urgency: row.urgency, status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt };
}
const Request = mongoose.models.BloodRequest || mongoose.model('BloodRequest', requestSchema);
module.exports = {
  async findAll(filters = {}) {
    const query = {};
    if (filters.userId !== undefined) query.userId = filters.userId;
    if (filters.status) query.status = filters.status;
    if (filters.bloodGroup) query.bloodGroup = filters.bloodGroup.trim().toUpperCase();
    return (await Request.find(query).sort({ _id: -1 })).map(formatRequest);
  },
  async findById(id) { return formatRequest(await Request.findById(id)); },
  async create(fields) { return formatRequest(await Request.create(fields)); },
  async updateById(id, updates) {
    const editableFields = ['patientName', 'bloodGroup', 'unitsRequired', 'hospital', 'city', 'phone', 'urgency', 'status'];
    const values = Object.fromEntries(editableFields
      .filter((field) => updates[field] !== undefined)
      .map((field) => [field, updates[field]]));
    values.updatedAt = new Date();
    if (values.bloodGroup !== undefined) values.bloodGroup = values.bloodGroup.trim().toUpperCase();
    return formatRequest(await Request.findByIdAndUpdate(id, { $set: values }, { new: true, runValidators: true }));
  },
  async deleteById(id) { return (await Request.deleteOne({ _id: id })).deletedCount > 0; }
};
