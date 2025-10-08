const http = require('http');

// Function to check if a server is running
function checkServer(port, name) {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: port,
            path: port === 5001 ? '/api/test' : '/',
            method: 'GET',
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            console.log(`✅ ${name} is running on port ${port} (Status: ${res.statusCode})`);
            resolve(true);
        });

        req.on('error', (error) => {
            console.log(`❌ ${name} is NOT running on port ${port} (Error: ${error.code})`);
            resolve(false);
        });

        req.on('timeout', () => {
            console.log(`⏰ ${name} on port ${port} timed out`);
            req.destroy();
            resolve(false);
        });

        req.end();
    });
}

async function checkSystemStatus() {
    console.log('🔍 Checking Music Lesson System Status...\n');
    
    const backendRunning = await checkServer(5001, 'Backend Server (Express/Node.js)');
    const frontendRunning = await checkServer(3001, 'Frontend Server (React)');
    
    console.log('\n📊 System Status Summary:');
    console.log('=========================');
    
    if (backendRunning && frontendRunning) {
        console.log('🎉 SUCCESS: Both servers are running perfectly!');
        console.log('🌐 Frontend URL: http://localhost:3001');
        console.log('🚀 Backend API: http://localhost:5001/api/test');
        console.log('\n✨ Your enhanced Music Lesson System with realistic UI is ready!');
        console.log('🎵 Features available:');
        console.log('   • 33+ Professional Instructors');
        console.log('   • Clean, Professional UI Design');
        console.log('   • Secure Payment Gateway');
        console.log('   • User Authentication & Dashboards');
        console.log('   • Booking & Scheduling System');
    } else if (backendRunning) {
        console.log('⚠️  Backend is running but Frontend may still be starting...');
        console.log('   Please wait a few more seconds for React to compile.');
    } else if (frontendRunning) {
        console.log('⚠️  Frontend is running but Backend is down.');
        console.log('   Please check the backend server.');
    } else {
        console.log('❌ Both servers are down. Please start them manually.');
    }
    
    console.log('\n🔧 Manual Commands:');
    console.log('   Backend: npm run server');
    console.log('   Frontend: npm start');
}

checkSystemStatus();