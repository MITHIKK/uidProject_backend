const { spawn, exec } = require('child_process');
const fetch = require('node-fetch');
const path = require('path');

let backendProcess = null;
let frontendProcess = null;

// Color codes for console output
const colors = {
  green: '\x1b[32m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  reset: '\x1b[0m',
  bright: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Wait for a specified time
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Check if port is available
async function checkPort(port) {
  try {
    const response = await fetch(`http://localhost:${port}`);
    return true;
  } catch (error) {
    return false;
  }
}

// Start backend server
function startBackend() {
  return new Promise((resolve, reject) => {
    log('🚀 Starting Backend Server...', 'green');
    
    backendProcess = spawn('node', ['music-school-server.js'], {
      cwd: process.cwd(),
      stdio: 'pipe'
    });

    backendProcess.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('MongoDB connected')) {
        log('✅ Backend: MongoDB connected', 'green');
      }
      if (output.includes('Music School Server running')) {
        log('✅ Backend: Server running on port 5001', 'green');
        resolve();
      }
      console.log(`Backend: ${output.trim()}`);
    });

    backendProcess.stderr.on('data', (data) => {
      console.error(`Backend Error: ${data.toString()}`);
    });

    backendProcess.on('error', (error) => {
      log(`❌ Backend failed to start: ${error.message}`, 'red');
      reject(error);
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      if (backendProcess && !backendProcess.killed) {
        log('✅ Backend server should be running now', 'green');
        resolve();
      }
    }, 15000);
  });
}

// Start frontend server  
function startFrontend() {
  return new Promise((resolve, reject) => {
    log('🎨 Starting Frontend Server...', 'blue');
    
    frontendProcess = spawn('npm', ['start'], {
      cwd: process.cwd(),
      stdio: 'pipe',
      shell: true
    });

    frontendProcess.stdout.on('data', (data) => {
      const output = data.toString();
      if (output.includes('webpack compiled') || output.includes('compiled successfully')) {
        log('✅ Frontend: Compiled successfully', 'blue');
        resolve();
      }
      if (output.includes('Local:') && output.includes('localhost')) {
        log('✅ Frontend: Server running', 'blue');
        resolve();
      }
      console.log(`Frontend: ${output.trim()}`);
    });

    frontendProcess.stderr.on('data', (data) => {
      const error = data.toString();
      if (!error.includes('warning') && !error.includes('deprecated')) {
        console.error(`Frontend Error: ${error}`);
      }
    });

    frontendProcess.on('error', (error) => {
      log(`❌ Frontend failed to start: ${error.message}`, 'red');
      reject(error);
    });

    // Timeout after 45 seconds
    setTimeout(() => {
      if (frontendProcess && !frontendProcess.killed) {
        log('✅ Frontend server should be running now', 'blue');
        resolve();
      }
    }, 30000);
  });
}

// Test backend API
async function testBackend() {
  log('🧪 Testing Backend API...', 'yellow');
  
  for (let i = 0; i < 10; i++) {
    try {
      const response = await fetch('http://localhost:5001/api/test');
      if (response.ok) {
        const data = await response.json();
        log('✅ Backend API is working!', 'green');
        return true;
      }
    } catch (error) {
      log(`⏳ Waiting for backend... (${i + 1}/10)`, 'yellow');
      await wait(3000);
    }
  }
  
  log('❌ Backend API test failed', 'red');
  return false;
}

// Test registration endpoint
async function testRegistration() {
  log('🧪 Testing Registration Endpoint...', 'yellow');
  
  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    email: `test${Date.now()}@example.com`,
    password: 'password123',
    role: 'student'
  };

  try {
    const response = await fetch('http://localhost:5001/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testUser)
    });

    if (response.ok) {
      const data = await response.json();
      log('✅ Registration endpoint working!', 'green');
      log(`✅ Test user created: ${data.user.firstName} ${data.user.lastName}`, 'green');
      return true;
    } else {
      const error = await response.json();
      log(`❌ Registration test failed: ${error.message}`, 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Registration test error: ${error.message}`, 'red');
    return false;
  }
}

// Display final instructions
function displayInstructions() {
  log('\n' + '='.repeat(60), 'bright');
  log('🎉 MUSIC ACADEMY SYSTEM IS READY!', 'green');
  log('='.repeat(60), 'bright');
  log('');
  log('🌐 Frontend URL: http://localhost:3000 (or the port shown above)', 'blue');
  log('🔧 Backend API: http://localhost:5001', 'green');
  log('');
  log('📝 TEST REGISTRATION:', 'yellow');
  log('1. Go to http://localhost:3000/register', 'reset');
  log('2. Fill the form with any valid data', 'reset');
  log('3. Select a role (Student/Instructor/Admin)', 'reset');
  log('4. Submit the form', 'reset');
  log('5. You should be logged in and redirected to dashboard', 'reset');
  log('');
  log('💳 TEST PAYMENT (if needed):', 'yellow');
  log('Card: 4242 4242 4242 4242', 'reset');
  log('Expiry: Any future date', 'reset');
  log('CVC: Any 3 digits', 'reset');
  log('');
  log('❌ TO STOP SERVERS: Press Ctrl+C', 'red');
  log('='.repeat(60), 'bright');
}

// Handle graceful shutdown
function handleShutdown() {
  log('\n🛑 Shutting down servers...', 'yellow');
  
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
    log('✅ Backend server stopped', 'green');
  }
  
  if (frontendProcess) {
    frontendProcess.kill('SIGTERM');
    log('✅ Frontend server stopped', 'green');
  }
  
  process.exit(0);
}

// Main execution
async function main() {
  try {
    log('🎵 Starting Music Academy System...', 'bright');
    log('');
    
    // Start backend
    await startBackend();
    await wait(5000); // Wait for backend to fully initialize
    
    // Test backend
    const backendWorking = await testBackend();
    if (!backendWorking) {
      throw new Error('Backend is not responding');
    }
    
    // Test registration
    await testRegistration();
    
    // Start frontend
    await startFrontend();
    await wait(10000); // Wait for frontend to compile
    
    // Display final instructions
    displayInstructions();
    
  } catch (error) {
    log(`❌ Startup failed: ${error.message}`, 'red');
    log('');
    log('🔍 Troubleshooting:', 'yellow');
    log('1. Make sure MongoDB is running', 'reset');
    log('2. Check if ports 5001 and 3000 are available', 'reset');
    log('3. Run: npm install', 'reset');
    log('4. Check for any error messages above', 'reset');
    
    handleShutdown();
  }
}

// Handle process termination
process.on('SIGINT', handleShutdown);
process.on('SIGTERM', handleShutdown);

// Start the system
main();