const { getDB } = require('../config/db');

function formatRequest(row) {
  if (!row) return null;
  return { id: row.id, user: row.userId, patientName: row.patientName, bloodGroup: row.bloodGroup,
    unitsRequired: row.unitsRequired, hospital: row.hospital, city: row.city, phone: row.phone,
    urgency: row.urgency, status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt };
}

module.exports = {
  async findAll(filters = {}) {
    const conditions = [];
    const params = [];
    if (filters.userId !== undefined) { conditions.push('userId = ?'); params.push(Number(filters.userId)); }
    if (filters.status) { conditions.push('status = ?'); params.push(filters.status); }
    if (filters.bloodGroup) { conditions.push('bloodGroup = ?'); params.push(filters.bloodGroup.trim().toUpperCase()); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return (await getDB().all(`SELECT * FROM blood_requests ${where} ORDER BY id DESC`, params)).map(formatRequest);
  },
  async findById(id) {
    return formatRequest(await getDB().get('SELECT * FROM blood_requests WHERE id = ?', [Number(id)]));
  },
  async create({ userId, patientName, bloodGroup, unitsRequired, hospital, city, phone, urgency = 'Normal' }) {
    const now = new Date().toISOString();
    const result = await getDB().run(
      `INSERT INTO blood_requests (userId, patientName, bloodGroup, unitsRequired, hospital, city, phone, urgency, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`,
      [Number(userId), patientName.trim(), bloodGroup.trim().toUpperCase(), unitsRequired, hospital.trim(), city.trim(), phone.trim(), urgency, now, now]
    );
    return this.findById(result.lastID);
  },
  async updateById(id, updates) {
    const editableFields = ['patientName', 'bloodGroup', 'unitsRequired', 'hospital', 'city', 'phone', 'urgency', 'status'];
    const fields = editableFields.filter((field) => updates[field] !== undefined);
    if (!fields.length) return this.findById(id);
    const values = fields.map((field) => field === 'bloodGroup' ? updates[field].trim().toUpperCase() : updates[field]);
    const sets = fields.map((field) => `${field} = ?`);
    sets.push('updatedAt = ?');
    values.push(new Date().toISOString(), Number(id));
    await getDB().run(`UPDATE blood_requests SET ${sets.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },
  async deleteById(id) {
    const result = await getDB().run('DELETE FROM blood_requests WHERE id = ?', [Number(id)]);
    return result.changes > 0;
  }
};
