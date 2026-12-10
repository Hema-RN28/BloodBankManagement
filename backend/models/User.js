const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['donor', 'needed', 'admin'], default: 'donor', required: true }
}, { timestamps: true, versionKey: false });

function formatUser(user, includePassword = false) {
  if (!user) return null;
  const value = typeof user.toObject === 'function' ? user.toObject() : user;
  return { id: String(value._id), name: value.name, email: value.email, role: value.role,
    createdAt: value.createdAt, updatedAt: value.updatedAt,
    ...(includePassword ? { password: value.password } : {}) };
}

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
module.exports = {
  async findById(id, { includePassword = false } = {}) {
    const query = UserModel.findById(id);
    if (includePassword) query.select('+password');
    return formatUser(await query, includePassword);
  },
  async findByEmail(email, { includePassword = false } = {}) {
    const query = UserModel.findOne({ email: email.trim().toLowerCase() });
    if (includePassword) query.select('+password');
    return formatUser(await query, includePassword);
  },
  async create({ name, email, password, role = 'donor' }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ name: name.trim(), email: email.trim().toLowerCase(), password: hashedPassword, role });
    return formatUser(user);
  },
  async deleteById(id) {
    const result = await UserModel.deleteOne({ _id: id });
    return result.deletedCount > 0;
  },
  async matchPassword(enteredPassword, hashedPassword) { return bcrypt.compare(enteredPassword, hashedPassword); }
};
