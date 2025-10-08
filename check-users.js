const mongoose = require('mongoose');
const User = require('./models/User');

const checkUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/uidproject');
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find({});
    
    console.log(`\n📊 Found ${users.length} users in database:`);
    console.log('=========================================');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.isActive}`);
      console.log(`   Password Hash: ${user.password.substring(0, 20)}...`);
      console.log('   ---');
    });
    
    // Test password comparison for Sarah
    const sarah = await User.findOne({ email: 'sarah@musicschool.com' });
    if (sarah) {
      console.log('\n🔐 Testing password for Sarah:');
      const isMatch = await sarah.comparePassword('instructor123');
      console.log(`Password "instructor123" matches: ${isMatch}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkUsers();