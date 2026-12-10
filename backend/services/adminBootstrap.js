const User = require('../models/User');

async function ensureAdminAccount() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email && !password) return null;
  if (!email || !password) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to enable the admin account');
  }
  if (password.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters long');
  }

  const configuredName = (process.env.ADMIN_NAME || '').trim();
  const existingUser = await User.findByEmail(email);

  if (!existingUser) {
    return User.create({
      name: configuredName || 'System Admin',
      email,
      password,
      role: 'admin'
    });
  }

  if (existingUser.role === 'admin') return existingUser;

  return User.promoteToAdmin(existingUser.id, {
    name: configuredName || existingUser.name,
    password
  });
}

module.exports = ensureAdminAccount;
