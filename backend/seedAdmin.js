const dotenv = require('dotenv');

dotenv.config();

const { connectDB, closeDB } = require('./config/db');
const User = require('./models/User');

/**
 * Creates the initial admin account using credentials from environment variables.
 * Run once via: npm run seed:admin
 */
const seedAdmin = async () => {
  try {
    const adminName = (process.env.ADMIN_NAME || 'System Admin').trim();
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before seeding admin');
    }

    if (adminPassword.length < 6) {
      throw new Error('ADMIN_PASSWORD must be at least 6 characters long');
    }

    await connectDB();

    const existingUser = await User.findByEmail(adminEmail);
    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`Admin account already exists for ${adminEmail}`);
      } else {
        console.error(`A non-admin user already exists with email ${adminEmail}`);
        process.exitCode = 1;
      }
      return;
    }

    const adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });

    console.log(`Initial admin account created successfully: ${adminUser.email} (ID: ${adminUser.id})`);
  } catch (error) {
    console.error(`Failed to seed admin: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
};

seedAdmin();
