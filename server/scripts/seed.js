import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import connectDB from '../config/db.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@sheconnect.org';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2026!';

    console.log(`Seeding Admin Account: ${adminEmail}`);

    // Check if user already exists
    await User.deleteMany({ email: adminEmail });

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Create admin user
    const admin = new User({
      email: adminEmail,
      password: hashedPassword,
    });

    await admin.save();

    console.log('🎉 Admin Account Seeded Successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
