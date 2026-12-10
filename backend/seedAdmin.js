const dotenv = require('dotenv');

dotenv.config();

const { connectDB, closeDB } = require('./config/db');
const ensureAdminAccount = require('./services/adminBootstrap');

/**
 * Creates the initial admin account using credentials from environment variables.
 * Run once via: npm run seed:admin
 */
const seedAdmin = async () => {
  try {
    await connectDB();
    const admin = await ensureAdminAccount();
    if (!admin) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding admin');
    console.log(`Admin account ready for ${admin.email} (ID: ${admin.id})`);
  } catch (error) {
    console.error(`Failed to seed admin: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
};

seedAdmin();
