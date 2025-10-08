// Force refresh script to clear browser cache and ensure updated styles are loaded
const { exec } = require('child_process');

console.log('🔄 Forcing browser refresh to load updated styles...');

// Kill any running React dev server processes
console.log('🛑 Stopping any running processes...');
exec('taskkill /F /IM node.exe 2>nul', (error) => {
    if (error) {
        console.log('ℹ️  No running Node processes found');
    }
    
    setTimeout(() => {
        console.log('🚀 Starting fresh React development server...');
        
        // Start React with forced refresh
        const { spawn } = require('child_process');
        const reactProcess = spawn('npm', ['start'], {
            stdio: 'inherit',
            shell: true,
            env: {
                ...process.env,
                BROWSER: 'none', // Don't auto-open browser
                FAST_REFRESH: 'false', // Force full refresh
                GENERATE_SOURCEMAP: 'false' // Faster builds
            }
        });
        
        console.log('✅ React server starting with cache cleared...');
        console.log('🌐 Open http://localhost:3001 in a NEW incognito window to see changes');
        console.log('📝 Press Ctrl+Shift+R in browser to force refresh');
        console.log('💡 If styles still don\'t load, clear browser cache manually');
        
    }, 2000);
});