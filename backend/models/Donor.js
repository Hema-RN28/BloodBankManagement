const { getDB } = require('../config/db');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function formatDonor(row) {
  if (!row) return null;
  return {
    id: row.id, user: row.userId || null, name: row.name, email: row.email,
    phone: row.phone, bloodGroup: row.bloodGroup, age: row.age, city: row.city,
    lastDonationDate: row.lastDonationDate, isAvailable: Boolean(row.isAvailable),
    createdAt: row.createdAt, updatedAt: row.updatedAt
  };
}

module.exports = {
  VALID_BLOOD_GROUPS,
  async findById(id) {
    return formatDonor(await getDB().get('SELECT * FROM donors WHERE id = ?', [Number(id)]));
  },
  async findByUserId(userId) {
    return formatDonor(await getDB().get('SELECT * FROM donors WHERE userId = ?', [Number(userId)]));
  },
  async findByEmail(email) {
    return formatDonor(await getDB().get('SELECT * FROM donors WHERE email = ?', [email.trim().toLowerCase()]));
  },
  async findAll(filters = {}) {
    const conditions = [];
    const params = [];
    if (filters.bloodGroup) {
      conditions.push('bloodGroup = ?');
      params.push(filters.bloodGroup.trim().toUpperCase());
    }
    if (filters.city) {
      conditions.push('LOWER(city) = LOWER(?)');
      params.push(filters.city.trim());
    }
    if (filters.isAvailable !== undefined) {
      conditions.push('isAvailable = ?');
      params.push(filters.isAvailable ? 1 : 0);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await getDB().all(`SELECT * FROM donors ${where} ORDER BY id DESC`, params);
    return rows.map(formatDonor);
  },
  async create({ userId = null, name, email, phone, bloodGroup, age, city, lastDonationDate = null, isAvailable = true }) {
    const now = new Date().toISOString();
    const result = await getDB().run(
      `INSERT INTO donors (userId, name, email, phone, bloodGroup, age, city, lastDonationDate, isAvailable, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, name.trim(), email.trim().toLowerCase(), phone.trim(), bloodGroup.trim().toUpperCase(), age,
        city.trim(), lastDonationDate, isAvailable ? 1 : 0, now, now]
    );
    return this.findById(result.lastID);
  },
  async updateById(id, updates) {
    const existing = await this.findById(id);
    if (!existing) return null;
    const merged = {
      name: updates.name !== undefined ? updates.name.trim() : existing.name,
      email: updates.email !== undefined ? updates.email.trim().toLowerCase() : existing.email,
      phone: updates.phone !== undefined ? updates.phone.trim() : existing.phone,
      bloodGroup: updates.bloodGroup !== undefined ? updates.bloodGroup.trim().toUpperCase() : existing.bloodGroup,
      age: updates.age !== undefined ? updates.age : existing.age,
      city: updates.city !== undefined ? updates.city.trim() : existing.city,
      lastDonationDate: updates.lastDonationDate !== undefined ? updates.lastDonationDate : existing.lastDonationDate,
      isAvailable: updates.isAvailable !== undefined ? updates.isAvailable : existing.isAvailable
    };
    await getDB().run(
      `UPDATE donors SET name = ?, email = ?, phone = ?, bloodGroup = ?, age = ?, city = ?, lastDonationDate = ?, isAvailable = ?, updatedAt = ? WHERE id = ?`,
      [merged.name, merged.email, merged.phone, merged.bloodGroup, merged.age, merged.city,
        merged.lastDonationDate, merged.isAvailable ? 1 : 0, new Date().toISOString(), Number(id)]
    );
    return this.findById(id);
  },
  async deleteById(id) {
    const result = await getDB().run('DELETE FROM donors WHERE id = ?', [Number(id)]);
    return result.changes > 0;
  }
};
