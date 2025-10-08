const mongoose = require('mongoose');

async function testDatabaseConnection() {
  try {
    console.log('🔗 Testing database connection...');
    
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/uidproject');
    console.log('✅ Successfully connected to MongoDB!');
    
    // Get database stats
    const db = mongoose.connection.db;
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\n📚 Available Collections:');
    collections.forEach(collection => {
      console.log(`   - ${collection.name}`);
    });
    
    // Count documents in each collection
    console.log('\n📊 Document Counts:');
    for (const collection of collections) {
      try {
        const count = await db.collection(collection.name).countDocuments();
        console.log(`   - ${collection.name}: ${count} documents`);
      } catch (error) {
        console.log(`   - ${collection.name}: Error counting documents`);
      }
    }
    
    // Sample queries
    console.log('\n🔍 Sample Data Preview:');
    
    // Show sample users by role
    try {
      const usersByRole = await db.collection('users').aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } }
      ]).toArray();
      
      console.log('   Users by role:');
      usersByRole.forEach(role => {
        console.log(`     ${role._id}: ${role.count} users`);
      });
    } catch (error) {
      console.log('   No users collection found');
    }
    
    console.log('\n🎯 MongoDB Compass Connection Details:');
    console.log('   Connection String: mongodb://localhost:27017');
    console.log('   Database Name: uidproject');
    console.log('   Host: localhost');
    console.log('   Port: 27017');
    
    console.log('\n✨ Your database is ready for MongoDB Compass!');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('   Error:', error.message);
    console.log('\n🔧 Troubleshooting steps:');
    console.log('   1. Ensure MongoDB is running: net start MongoDB');
    console.log('   2. Check if port 27017 is available');
    console.log('   3. Run sample data creation: npm run create-sample-data');
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Connection closed.');
    process.exit(0);
  }
}

testDatabaseConnection();