const { getDB } = require('../config/db');

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LOW_STOCK_THRESHOLD = 5;

function computeAvailability(unitsAvailable) {
  if (unitsAvailable <= 0) return { isAvailable: false, availabilityStatus: 'Out of Stock' };
  if (unitsAvailable < LOW_STOCK_THRESHOLD) return { isAvailable: true, availabilityStatus: 'Low Stock' };
  return { isAvailable: true, availabilityStatus: 'Available' };
}

function formatInventory(row) {
  if (!row) return null;
  return { id: row.id, bloodGroup: row.bloodGroup, unitsAvailable: row.unitsAvailable,
    isAvailable: Boolean(row.isAvailable), availabilityStatus: row.availabilityStatus,
    lastUpdatedBy: row.lastUpdatedBy || null, createdAt: row.createdAt, updatedAt: row.updatedAt };
}

module.exports = {
  VALID_BLOOD_GROUPS, computeAvailability,
  async findAll() {
    return (await getDB().all('SELECT * FROM blood_inventory ORDER BY bloodGroup ASC')).map(formatInventory);
  },
  async findById(id) {
    return formatInventory(await getDB().get('SELECT * FROM blood_inventory WHERE id = ?', [Number(id)]));
  },
  async findByBloodGroup(bloodGroup) {
    return formatInventory(await getDB().get('SELECT * FROM blood_inventory WHERE bloodGroup = ?', [bloodGroup.trim().toUpperCase()]));
  },
  async create({ bloodGroup, unitsAvailable, lastUpdatedBy = null }) {
    const normalizedGroup = bloodGroup.trim().toUpperCase();
    const { isAvailable, availabilityStatus } = computeAvailability(unitsAvailable);
    const now = new Date().toISOString();
    const result = await getDB().run(
      `INSERT INTO blood_inventory (bloodGroup, unitsAvailable, isAvailable, availabilityStatus, lastUpdatedBy, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [normalizedGroup, unitsAvailable, isAvailable ? 1 : 0, availabilityStatus, lastUpdatedBy, now, now]
    );
    return this.findById(result.lastID);
  },
  async updateById(id, { bloodGroup, unitsAvailable, lastUpdatedBy }) {
    const existing = await this.findById(id);
    if (!existing) return null;
    const nextGroup = bloodGroup !== undefined ? bloodGroup.trim().toUpperCase() : existing.bloodGroup;
    const nextUnits = unitsAvailable !== undefined ? unitsAvailable : existing.unitsAvailable;
    const { isAvailable, availabilityStatus } = computeAvailability(nextUnits);
    await getDB().run(
      `UPDATE blood_inventory SET bloodGroup = ?, unitsAvailable = ?, isAvailable = ?, availabilityStatus = ?, lastUpdatedBy = ?, updatedAt = ? WHERE id = ?`,
      [nextGroup, nextUnits, isAvailable ? 1 : 0, availabilityStatus, lastUpdatedBy, new Date().toISOString(), Number(id)]
    );
    return this.findById(id);
  },
  async deleteById(id) {
    const result = await getDB().run('DELETE FROM blood_inventory WHERE id = ?', [Number(id)]);
    return result.changes > 0;
  }
};
