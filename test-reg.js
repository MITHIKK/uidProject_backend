const fetch = require('node-fetch');

// Test if backend is running
async function testBackend() {
  try {
    console.log('🏃‍♂️ Checking if backend is running...');
    const response = await fetch('http://localhost:5001/api/test');
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Backend is running!');
      console.log('📋 Test response:', data.message);
      return true;
    } else {
      console.log('❌ Backend responded with error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Backend is not responding');
    console.log('💡 Please start the backend server: npm run server');
    return false;
  }
}

// Test registration endpoint
async function testRegistration() {
  const testUser = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'student'
  };

  try {
    console.log('🧪 Testing registration endpoint...');
    console.log('📤 Sending data:', testUser);

    const response = await fetch('http://localhost:5001/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testUser)
    });

    console.log('📊 Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Registration successful!');
      console.log('📋 Response:', {
        message: data.message,
        user: data.user,
        hasToken: !!data.token
      });
    } else {
      const error = await response.json();
      console.log('❌ Registration failed!');
      console.log('📋 Error:', error);
    }
  } catch (error) {
    console.error('💥 Network error:', error.message);
    console.log('');
    console.log('🔍 Troubleshooting:');
    console.log('1. Make sure MongoDB is running');
    console.log('2. Make sure backend server is running on port 5001');
    console.log('3. Check if http://localhost:5001/api/test works');
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting registration tests...\n');
  
  const backendRunning = await testBackend();
  console.log('');
  
  if (backendRunning) {
    await testRegistration();
  }
  
  console.log('\n🏁 Test completed!');
}

runTests();