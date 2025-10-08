const axios = require('axios');

const testLogin = async () => {
  try {
    console.log('🧪 Testing login for Sarah Johnson...');
    
    const response = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'sarah@musicschool.com',
      password: 'instructor123'
    });
    
    console.log('✅ Login successful!');
    console.log('Response:', response.data);
    
  } catch (error) {
    console.log('❌ Login failed!');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
      console.log('Headers:', error.response.headers);
    } else if (error.request) {
      console.log('No response received:', error.request);
    } else {
      console.log('Error setting up request:', error.message);
    }
    console.log('Full error:', error.code);
  }
};

testLogin();