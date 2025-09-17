#!/usr/bin/env node

/**
 * Quick Position Creation Script
 * Creates a sample position for immediate testing
 */

const BASE_URL = 'http://localhost:3002';

const samplePosition = {
  name: 'Golf Operations Intern - Dubai',
  description: 'Join our world-class golf operations team in Dubai. This internship offers hands-on experience in golf course management, customer service, and hospitality operations at a premier golf destination.',
  location: 'Dubai, UAE',
  department: 'Golf Operations',
  employmentType: 'Internship',
  experienceLevel: 'Entry Level',
  tags: ['golf', 'operations', 'hospitality', 'dubai', 'customer-service'],
  questions: [
    {
      id: '1',
      question: 'Tell us about yourself and why you\'re passionate about golf operations',
      type: 'video',
      required: true,
      timeLimit: 120
    },
    {
      id: '2',
      question: 'Describe a time when you provided excellent customer service. What made it special?',
      type: 'video',
      required: true,
      timeLimit: 90
    },
    {
      id: '3',
      question: 'What do you hope to learn from this internship experience in Dubai?',
      type: 'video',
      required: true,
      timeLimit: 60
    }
  ]
};

async function createSamplePosition() {
  console.log('🚀 Creating Sample Position for Testing');
  console.log('=' .repeat(50));
  
  try {
    console.log('📝 Position Details:');
    console.log(`   Title: ${samplePosition.name}`);
    console.log(`   Location: ${samplePosition.location}`);
    console.log(`   Department: ${samplePosition.department}`);
    console.log(`   Questions: ${samplePosition.questions.length}`);
    
    console.log('\n➕ Creating position...');
    
    const response = await fetch(`${BASE_URL}/api/admin/positions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(samplePosition),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Failed to create position: ${error.error}`);
    }
    
    const result = await response.json();
    console.log('✅ Position created successfully!');
    console.log(`🆔 Position ID: ${result.position.id}`);
    console.log(`📋 Position Name: ${result.position.name}`);
    
    console.log('\n🔄 Attempting to sync with Hireflix...');
    
    const syncResponse = await fetch(`${BASE_URL}/api/admin/positions/${result.position.id}/sync-hireflix`, {
      method: 'POST',
    });
    
    if (syncResponse.ok) {
      const syncResult = await syncResponse.json();
      console.log('✅ Position synced to Hireflix successfully!');
      console.log(`🆔 Hireflix Position ID: ${syncResult.hireflixPosition?.id}`);
      
      console.log('\n🎯 NEXT STEPS:');
      console.log('1. Login to https://app.hireflix.com');
      console.log('2. Find your position and add interview questions');
      console.log('3. Activate the position for interviews');
      console.log('4. Test the application flow on your website');
      
    } else {
      const syncError = await syncResponse.json();
      console.log('⚠️  Hireflix sync failed:', syncError.error);
      console.log('💡 You can manually sync later via the admin panel');
    }
    
    console.log('\n🌐 Access Points:');
    console.log(`   Website: ${BASE_URL}`);
    console.log(`   Admin Panel: Click the ⚙️ icon on the website`);
    console.log(`   Position Management: ${BASE_URL}/admin/positions`);
    
    console.log('\n🎉 Sample position is ready for testing!');
    
    return result.position;
    
  } catch (error) {
    console.error('❌ Error creating sample position:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure your server is running (npm run dev)');
    console.log('2. Check that the server is accessible at', BASE_URL);
    console.log('3. Verify your Hireflix API key is set');
    
    return null;
  }
}

async function checkServerStatus() {
  try {
    const response = await fetch(BASE_URL, { method: 'HEAD' });
    if (response.ok) {
      console.log('✅ Server is running');
      return true;
    } else {
      console.log('❌ Server responded with error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Server is not accessible');
    console.log('💡 Run: npm run dev');
    return false;
  }
}

async function main() {
  console.log('🎯 Quick Position Setup Tool');
  console.log('This will create a sample position for immediate testing');
  console.log('=' .repeat(60));
  
  // Check server status
  const serverOk = await checkServerStatus();
  if (!serverOk) {
    console.log('\n❌ Cannot proceed without server running');
    process.exit(1);
  }
  
  // Create the position
  const position = await createSamplePosition();
  
  if (position) {
    console.log('\n' + '=' .repeat(60));
    console.log('🎉 SUCCESS! Your recruitment platform is ready to test.');
    console.log('\n📋 What you can do now:');
    console.log('   ✅ Visit your website and click "Apply Now"');
    console.log('   ✅ Select the position you just created');
    console.log('   ✅ Fill out the application form');
    console.log('   ✅ Check the admin panel for position management');
    console.log('   ✅ Monitor console logs for integration details');
  } else {
    console.log('\n❌ Position creation failed. Check the errors above.');
  }
}

// Run the script
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
