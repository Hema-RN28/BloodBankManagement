const bcrypt = require('bcryptjs');
const { getDB } = require('../config/db');

function sanitizeUser(row) {
  if (!row) return null;
  const { password, ...safeUser } = row;
  return safeUser;
}

module.exports = {
  async findById(id, { includePassword = false } = {}) {
    const row = await getDB().get('SELECT * FROM users WHERE id = ?', [Number(id)]);
    return includePassword ? row || null : sanitizeUser(row);
  },
  async findByEmail(email, { includePassword = false } = {}) {
    const row = await getDB().get('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    return includePassword ? row || null : sanitizeUser(row);
  },
  async create({ name, email, password, role = 'donor' }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    const result = await getDB().run(
      'INSERT INTO users (name, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), hashedPassword, role, now, now]
    );
    return this.findById(result.lastID);
  },
  async promoteToAdmin(id, { password, name }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await getDB().run(
      "UPDATE users SET name = ?, password = ?, role = 'admin', updatedAt = ? WHERE id = ?",
      [name.trim(), hashedPassword, new Date().toISOString(), Number(id)]
    );
    return this.findById(id);
  },
  async deleteById(id) {
    const result = await getDB().run('DELETE FROM users WHERE id = ?', [Number(id)]);
    return result.changes > 0;
  },
  async matchPassword(enteredPassword, hashedPassword) {
    return bcrypt.compare(enteredPassword, hashedPassword);
  }
};
