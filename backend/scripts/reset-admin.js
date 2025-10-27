// Usage: node scripts/reset-admin.js [username] [password]
// If not provided, defaults to ADMIN_USERNAME/ADMIN_PASSWORD from .env or admin/admin123

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const User = require('../models/User');

(async () => {
  const username = process.argv[2] || process.env.ADMIN_USERNAME || 'admin';
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || 'admin123';

  try {
    await sequelize.authenticate();

    let user = await User.findOne({ where: { username } });
    const hash = await bcrypt.hash(password, 10);

    if (!user) {
      user = await User.create({ username, hashedPassword: hash });
      console.log(`Created admin user: ${username} with password: ${password}`);
    } else {
      user.hashedPassword = hash;
      await user.save();
      console.log(`Reset password for admin user: ${username} to: ${password}`);
    }

    process.exit(0);
  } catch (err) {
    console.error('Failed to reset admin:', err.message);
    process.exit(1);
  }
})();