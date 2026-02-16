require('dotenv').config();

const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const User = require('../models/user.model');

const seedOwner = async () => {
  try {
    await connectDB();

    const existingOwner = await User.findOne({ role: 'owner' });

    if (existingOwner) {
      console.log('Owner already exists');
      process.exit();
    }

    const hashedPassword = await bcrypt.hash('123456', 10);

    const owner = await User.create({
      name: 'Owner',
      email: 'owner@test.com',
      password: hashedPassword,
      role: 'owner',
      balance: 100000,
    });

    console.log('Owner created successfully');
    console.log(owner);

    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedOwner();
