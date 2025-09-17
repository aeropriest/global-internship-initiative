#!/usr/bin/env node

/**
 * Ngrok Webhook Helper
 * Manages ngrok tunnel and provides webhook setup information
 */

async function getNgrokInfo() {
  try {
    console.log('🌐 Checking Ngrok Tunnel Status');
    console.log('=' .repeat(40));
    
    // Get ngrok tunnel information
    const response = await fetch('http://localhost:4040/api/tunnels');
    if (!response.ok) {
      throw new Error('Ngrok dashboard not accessible. Is ngrok running?');
    }
    
    const data = await response.json();
    const tunnel = data.tunnels.find(t => t.config.addr === 'http://localhost:3000');
    
    if (!tunnel) {
      throw new Error('No tunnel found for localhost:3000');
    }
    
    const publicUrl = tunnel.public_url;
    const webhookUrl = `${publicUrl}/api/webhooks/hireflix`;
    
    console.log('✅ Ngrok Tunnel Active');
    console.log(`🔗 Public URL: ${publicUrl}`);
    console.log(`📡 Webhook URL: ${webhookUrl}`);
    console.log(`📊 Dashboard: http://localhost:4040`);
    
    // Test webhook endpoint
    console.log('\n🧪 Testing Webhook Endpoint');
    console.log('-'.repeat(30));
    
    try {
      const webhookResponse = await fetch(webhookUrl);
      if (webhookResponse.ok) {
        const webhookInfo = await webhookResponse.json();
        console.log('✅ Webhook endpoint accessible');
        console.log(`📋 Events: ${webhookInfo.events.join(', ')}`);
      } else {
        console.log('⚠️  Webhook endpoint returned:', webhookResponse.status);
      }
    } catch (webhookError) {
      console.log('❌ Webhook endpoint test failed:', webhookError.message);
    }
    
    // Provide setup instructions
    console.log('\n🔧 Hireflix Setup Instructions');
    console.log('-'.repeat(30));
    console.log('1. Login to: https://admin.hireflix.com/en/my-account/webhooks');
    console.log(`2. Add webhook URL: ${webhookUrl}`);
    console.log('3. Select event: interview.finish');
    console.log('4. Save and activate webhook');
    
    console.log('\n📱 Quick Test Command');
    console.log('-'.repeat(30));
    console.log(`curl -X POST ${webhookUrl} \\`);
    console.log('  -H "Content-Type: application/json" \\');
    console.log('  -d \'{"event":"interview.finish","interview":{"id":"test"}}\'');
    
    return {
      success: true,
      publicUrl: publicUrl,
      webhookUrl: webhookUrl,
      dashboardUrl: 'http://localhost:4040'
    };
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    console.log('\n🔧 Troubleshooting');
    console.log('-'.repeat(20));
    console.log('1. Start ngrok: ngrok http 3000');
    console.log('2. Check dashboard: http://localhost:4040');
    console.log('3. Verify server running on port 3000');
    
    return { success: false, error: error.message };
  }
}

async function testWebhookThroughNgrok() {
  try {
    console.log('\n🎬 Testing Webhook Through Ngrok');
    console.log('=' .repeat(40));
    
    // Get tunnel info first
    const tunnelResponse = await fetch('http://localhost:4040/api/tunnels');
    const tunnelData = await tunnelResponse.json();
    const tunnel = tunnelData.tunnels.find(t => t.config.addr === 'http://localhost:3000');
    
    if (!tunnel) {
      throw new Error('No ngrok tunnel found');
    }
    
    const webhookUrl = `${tunnel.public_url}/api/webhooks/hireflix`;
    
    // Test webhook with sample data
    const testPayload = {
      event: 'interview.finish',
      interview: {
        id: `ngrok_test_${Date.now()}`,
        candidate: {
          name: 'Ngrok Test User',
          email: 'test@example.com'
        },
        position: {
          id: '68bebf34f645b450b7944dbb',
          name: 'Operations Internship'
        },
        status: 'completed',
        completed_at: new Date().toISOString()
      },
      external_id: `test_candidate_${Date.now()}`
    };
    
    console.log('📤 Sending test webhook...');
    console.log(`🔗 URL: ${webhookUrl}`);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload),
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Webhook test successful!');
      console.log(`📊 Result: ${result.message}`);
      console.log(`🎬 Interview ID: ${result.interviewId}`);
      console.log(`👤 Candidate ID: ${result.candidateId}`);
      
      if (result.redirectUrl) {
        console.log(`🔗 Redirect URL: ${result.redirectUrl}`);
      }
      
      return { success: true, result: result };
    } else {
      const error = await response.json();
      throw new Error(`Webhook test failed: ${error.error}`);
    }
    
  } catch (error) {
    console.error('❌ Webhook test failed:', error.message);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🚀 Ngrok Webhook Helper');
  console.log('Managing ngrok tunnel for Hireflix webhook integration');
  console.log('=' .repeat(60));
  
  // Get ngrok tunnel information
  const tunnelInfo = await getNgrokInfo();
  
  if (tunnelInfo.success) {
    // Test webhook functionality
    const webhookTest = await testWebhookThroughNgrok();
    
    console.log('\n' + '=' .repeat(60));
    
    if (webhookTest.success) {
      console.log('🎉 NGROK WEBHOOK SETUP COMPLETE!');
      console.log('\n📊 Summary:');
      console.log(`   🌐 Public URL: ${tunnelInfo.publicUrl}`);
      console.log(`   📡 Webhook URL: ${tunnelInfo.webhookUrl}`);
      console.log(`   📊 Dashboard: ${tunnelInfo.dashboardUrl}`);
      console.log('   ✅ Webhook functionality verified');
      
      console.log('\n🎯 Next Steps:');
      console.log('   1. Configure webhook in Hireflix admin panel');
      console.log('   2. Test with real interview completion');
      console.log('   3. Monitor requests in ngrok dashboard');
      
      console.log('\n🔗 Hireflix Webhook Configuration:');
      console.log(`   URL: ${tunnelInfo.webhookUrl}`);
      console.log('   Event: interview.finish');
      console.log('   Method: POST');
      
    } else {
      console.log('⚠️  Webhook test failed, but tunnel is active');
      console.log('Check server logs for issues');
    }
  } else {
    console.log('❌ Ngrok setup incomplete');
    console.log('Please start ngrok and try again');
  }
}

// Run the helper
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
