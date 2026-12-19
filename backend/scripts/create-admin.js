const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const Admin = require('../models/Admin');

async function createOrUpdateAdmin() {
  const password = process.argv[2];
  const email = (process.argv[3] || 'admin@itsolutionzonebpl.org').trim().toLowerCase();
  const name = process.argv[4] || 'Administrator';

  if (!password || password.length < 8) {
    console.error('Usage: node scripts/create-admin.js <password-min-8-chars> [email] [name]');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/itsolutionzone');
    console.log('Connected to Database');

    let admin = await Admin.findOne({ email }).select('+password');

    if (admin) {
      admin.password = password;
      await admin.save();
      console.log(`Updated password for existing admin: ${email}`);
    } else {
      const count = await Admin.countDocuments();
      if (count > 0) {
        console.error('An admin account already exists. Pass the existing admin email to update its password.');
        process.exit(1);
      }
      await Admin.create({ email, password, name, role: 'admin' });
      console.log(`Initial admin account created: ${email}`);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createOrUpdateAdmin();
