#!/usr/bin/env node

/**
 * Comprehensive Browser Error Check
 * Tests all pages and APIs for errors
 */

async function checkAllEndpoints() {
  console.log('🌐 Comprehensive Browser Error Check');
  console.log('=' .repeat(50));
  
  const tests = [
    // Frontend Pages
    { name: 'Homepage', url: 'http://localhost:3000', type: 'page' },
    { name: 'Application Page', url: 'http://localhost:3000/apply', type: 'page' },
    { name: 'Confirmation Page', url: 'http://localhost:3000/apply/confirmation?candidateId=test', type: 'page' },
    
    // API Endpoints
    { name: 'Hireflix Positions API', url: 'http://localhost:3000/api/hireflix-positions', type: 'api' },
    { name: 'Admin Positions API', url: 'http://localhost:3000/api/admin/positions', type: 'api' },
    { name: 'Webhook Info', url: 'http://localhost:3000/api/webhooks/hireflix', type: 'api' },
    
    // Ngrok URLs (if available)
    { name: 'Ngrok Homepage', url: 'https://65e0caf24b04.ngrok-free.app', type: 'page' },
    { name: 'Ngrok Webhook', url: 'https://65e0caf24b04.ngrok-free.app/api/webhooks/hireflix', type: 'api' }
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      console.log(`\n🧪 Testing: ${test.name}`);
      console.log(`🔗 URL: ${test.url}`);
      
      const startTime = Date.now();
      const response = await fetch(test.url);
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      const status = response.status;
      const statusText = response.statusText;
      
      let result = {
        name: test.name,
        url: test.url,
        type: test.type,
        status: status,
        statusText: statusText,
        responseTime: responseTime,
        success: status >= 200 && status < 400
      };
      
      if (test.type === 'api') {
        try {
          const data = await response.json();
          result.hasValidJson = true;
          result.dataPreview = JSON.stringify(data).substring(0, 100) + '...';
        } catch (jsonError) {
          result.hasValidJson = false;
          result.error = 'Invalid JSON response';
        }
      }
      
      if (result.success) {
        console.log(`✅ Status: ${status} ${statusText} (${responseTime}ms)`);
        if (result.hasValidJson !== undefined) {
          console.log(`📄 JSON: ${result.hasValidJson ? 'Valid' : 'Invalid'}`);
        }
      } else {
        console.log(`❌ Status: ${status} ${statusText} (${responseTime}ms)`);
      }
      
      results.push(result);
      
    } catch (error) {
      console.log(`💥 Error: ${error.message}`);
      results.push({
        name: test.name,
        url: test.url,
        type: test.type,
        success: false,
        error: error.message
      });
    }
  }
  
  return results;
}

async function checkServerLogs() {
  console.log('\n📋 Server Status Check');
  console.log('-'.repeat(30));
  
  try {
    // Check if server is responding
    const response = await fetch('http://localhost:3000/api/hireflix-positions');
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Server responding normally');
      console.log(`📊 Positions available: ${data.total || 0}`);
      return true;
    } else {
      console.log('⚠️  Server responding with errors');
      return false;
    }
  } catch (error) {
    console.log('❌ Server not responding:', error.message);
    return false;
  }
}

async function checkCommonIssues() {
  console.log('\n🔍 Common Issues Check');
  console.log('-'.repeat(30));
  
  const issues = [];
  
  // Check if ngrok is running
  try {
    const ngrokResponse = await fetch('http://localhost:4040/api/tunnels');
    if (ngrokResponse.ok) {
      const tunnels = await ngrokResponse.json();
      const activeTunnel = tunnels.tunnels.find(t => t.config.addr === 'http://localhost:3000');
      if (activeTunnel) {
        console.log('✅ Ngrok tunnel active:', activeTunnel.public_url);
      } else {
        console.log('⚠️  No active tunnel for port 3000');
        issues.push('Ngrok tunnel not found for port 3000');
      }
    } else {
      console.log('⚠️  Ngrok dashboard not accessible');
      issues.push('Ngrok not running');
    }
  } catch (error) {
    console.log('❌ Ngrok check failed:', error.message);
    issues.push('Ngrok not accessible');
  }
  
  // Check environment variables
  console.log('\n🔧 Environment Check:');
  const envVars = ['MANATAL_API_TOKEN', 'HIREFLIX_API_KEY', 'RESEND_API_KEY'];
  envVars.forEach(varName => {
    // We can't actually check env vars from client, but we can note what should be checked
    console.log(`📋 ${varName}: Should be configured in .env.local`);
  });
  
  return issues;
}

async function generateErrorReport(results, issues) {
  console.log('\n' + '=' .repeat(60));
  console.log('📊 COMPREHENSIVE ERROR REPORT');
  console.log('=' .repeat(60));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`\n✅ Successful Tests: ${successful.length}/${results.length}`);
  successful.forEach(result => {
    console.log(`   ✅ ${result.name}: ${result.status} (${result.responseTime || 'N/A'}ms)`);
  });
  
  if (failed.length > 0) {
    console.log(`\n❌ Failed Tests: ${failed.length}/${results.length}`);
    failed.forEach(result => {
      console.log(`   ❌ ${result.name}: ${result.error || result.status}`);
    });
  }
  
  if (issues.length > 0) {
    console.log(`\n⚠️  Issues Found: ${issues.length}`);
    issues.forEach(issue => {
      console.log(`   ⚠️  ${issue}`);
    });
  }
  
  console.log('\n🎯 Browser Testing Recommendations:');
  console.log('   1. Open browser preview: http://127.0.0.1:51701');
  console.log('   2. Check browser console (F12) for JavaScript errors');
  console.log('   3. Test form functionality on /apply page');
  console.log('   4. Verify position loading works');
  console.log('   5. Test mobile responsiveness');
  
  console.log('\n📱 Mobile Testing:');
  console.log('   • Use browser dev tools device simulation');
  console.log('   • Test touch interactions');
  console.log('   • Verify form usability on mobile');
  
  const overallHealth = failed.length === 0 && issues.length === 0 ? 'EXCELLENT' : 
                       failed.length <= 2 && issues.length <= 1 ? 'GOOD' : 'NEEDS ATTENTION';
  
  console.log(`\n🏥 Overall System Health: ${overallHealth}`);
  
  return {
    successful: successful.length,
    failed: failed.length,
    issues: issues.length,
    health: overallHealth
  };
}

async function main() {
  console.log('🧪 Comprehensive Browser Error Check');
  console.log('Testing all endpoints and checking for common issues');
  console.log('=' .repeat(70));
  
  // Run all checks
  const results = await checkAllEndpoints();
  const serverOk = await checkServerLogs();
  const issues = await checkCommonIssues();
  
  // Generate report
  const report = await generateErrorReport(results, issues);
  
  console.log('\n' + '=' .repeat(70));
  
  if (report.health === 'EXCELLENT') {
    console.log('🎉 ALL SYSTEMS OPERATIONAL!');
    console.log('\n🌐 Ready for browser testing:');
    console.log('   📱 Browser Preview: http://127.0.0.1:51701');
    console.log('   🖥️  Direct Access: http://localhost:3000');
    console.log('   📡 Webhook URL: https://65e0caf24b04.ngrok-free.app/api/webhooks/hireflix');
    
    console.log('\n🎯 Test the complete flow:');
    console.log('   1. Visit application page');
    console.log('   2. Form should be pre-filled');
    console.log('   3. Select a position and submit');
    console.log('   4. Test Hireflix integration');
    
  } else {
    console.log('⚠️  SYSTEM NEEDS ATTENTION');
    console.log(`   Failed tests: ${report.failed}`);
    console.log(`   Issues found: ${report.issues}`);
    console.log('\n🔧 Check the details above for specific problems');
  }
  
  console.log('\n🚀 Your recruitment platform is ready for testing!');
}

// Run the comprehensive check
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
