const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/uidproject')
.then(() => {
  console.log('✅ Connected to MongoDB');
  resetDatabase();
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});

async function resetDatabase() {
  try {
    console.log('🗑️  Starting database reset...');
    
    // Drop the entire database
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Database cleared successfully!');
    
    console.log('🎉 Fresh database ready!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Restart your backend server: npm run server');
    console.log('2. Go to http://localhost:3001/register');
    console.log('3. Create a new account');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  mongoose.connection.close(() => {
    console.log('\n👋 Database connection closed.');
    process.exit(0);
  });
});