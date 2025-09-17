#!/usr/bin/env node

/**
 * Pre-filled Form Test
 * Tests the application flow with pre-filled data
 */

async function testPrefilledForm() {
  console.log('📝 Testing Pre-filled Application Form');
  console.log('=' .repeat(50));
  
  try {
    // Test 1: Check application page loads
    console.log('🌐 Test 1: Application Page Access');
    console.log('-'.repeat(30));
    
    const pageResponse = await fetch('http://localhost:3000/apply');
    if (pageResponse.ok) {
      console.log('✅ Application page accessible');
      console.log('📋 Pre-filled form ready for testing');
    } else {
      throw new Error(`Application page failed: ${pageResponse.status}`);
    }
    
    // Test 2: Verify positions are loading
    console.log('\n📋 Test 2: Position Loading');
    console.log('-'.repeat(30));
    
    const positionsResponse = await fetch('http://localhost:3000/api/hireflix-positions');
    if (positionsResponse.ok) {
      const positionsData = await positionsResponse.json();
      console.log('✅ Positions API working');
      console.log(`📊 Available positions: ${positionsData.total}`);
      
      positionsData.positions.forEach((pos, index) => {
        console.log(`   ${index + 1}. ${pos.name} (ID: ${pos.id})`);
      });
      
      // Test 3: Simulate form submission with pre-filled data
      console.log('\n🚀 Test 3: Pre-filled Form Submission');
      console.log('-'.repeat(30));
      
      const testFormData = new FormData();
      
      // Pre-filled data (matching what's in the form)
      const prefilledData = {
        firstName: 'Ashok',
        lastName: 'Jaiswal',
        email: 'ashok.jaiswal@gmail.com',
        phone: '+91 80502 02190',
        location: 'Dubai, UAE',
        nationality: 'Indian',
        rightToWork: 'true',
        positionId: positionsData.positions[0].id, // First available position
        university: 'University of Technology',
        degree: 'Bachelor of Business Management',
        graduationYear: '2024',
        experience: 'Previous experience in hospitality and customer service at premium establishments. Strong background in operations management and team leadership.',
        motivation: 'Passionate about hospitality and golf operations. Seeking international experience to advance my career in club management and operations. Excited to contribute to the success of 59 Club Academy and learn from industry leaders.',
        availability: '6-months',
        gdprConsent: 'true',
        marketingConsent: 'true'
      };
      
      // Add form data
      Object.entries(prefilledData).forEach(([key, value]) => {
        testFormData.append(key, value);
      });
      
      // Add a test CV file
      const testCV = new Blob(['Test CV for Ashok Jaiswal - Pre-filled Form Test'], 
                             { type: 'text/plain' });
      testFormData.append('files', testCV, 'ashok-jaiswal-cv.txt');
      
      console.log('📝 Pre-filled data summary:');
      console.log(`   👤 Name: ${prefilledData.firstName} ${prefilledData.lastName}`);
      console.log(`   📧 Email: ${prefilledData.email}`);
      console.log(`   📍 Location: ${prefilledData.location}`);
      console.log(`   🎓 University: ${prefilledData.university}`);
      console.log(`   📋 Position: ${positionsData.positions[0].name}`);
      
      console.log('\n🌐 Testing candidate creation...');
      
      const candidateResponse = await fetch('http://localhost:3000/api/create-candidate', {
        method: 'POST',
        body: testFormData,
      });
      
      if (candidateResponse.ok) {
        const candidateResult = await candidateResponse.json();
        console.log('✅ Candidate creation successful!');
        console.log(`🆔 Candidate ID: ${candidateResult.candidateId}`);
        console.log(`🎯 Score: ${candidateResult.score}/70`);
        console.log(`🏷️  Tags: ${candidateResult.tags.join(', ')}`);
        
        // Test 4: Test email sending with pre-filled data
        console.log('\n📧 Test 4: Email Notification');
        console.log('-'.repeat(30));
        
        const emailData = {
          candidateId: candidateResult.candidateId,
          email: prefilledData.email,
          firstName: prefilledData.firstName,
          lastName: prefilledData.lastName,
          score: candidateResult.score,
          tags: candidateResult.tags,
          applicationData: {
            university: prefilledData.university,
            degree: prefilledData.degree,
            graduationYear: prefilledData.graduationYear,
            location: prefilledData.location,
            nationality: prefilledData.nationality,
            availability: prefilledData.availability
          }
        };
        
        const emailResponse = await fetch('http://localhost:3000/api/send-confirmation-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailData),
        });
        
        if (emailResponse.ok) {
          const emailResult = await emailResponse.json();
          console.log('✅ Email sent successfully!');
          console.log(`📨 Email ID: ${emailResult.emailId}`);
          console.log(`📧 Sent to: ${emailResult.sentTo}`);
          console.log(`🔧 Provider: ${emailResult.provider}`);
          
          return {
            success: true,
            candidateId: candidateResult.candidateId,
            score: candidateResult.score,
            emailId: emailResult.emailId,
            positionUsed: positionsData.positions[0].name
          };
        } else {
          console.log('⚠️  Email sending failed');
        }
        
      } else {
        console.log('❌ Candidate creation failed');
      }
      
    } else {
      throw new Error(`Positions API failed: ${positionsResponse.status}`);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🧪 Pre-filled Form Testing Suite');
  console.log('Testing application flow with pre-filled data for quick testing');
  console.log('=' .repeat(70));
  
  const result = await testPrefilledForm();
  
  console.log('\n' + '=' .repeat(70));
  
  if (result.success) {
    console.log('🎉 PRE-FILLED FORM TEST SUCCESS!');
    console.log('\n📊 Test Results:');
    console.log(`   👤 Candidate Created: ${result.candidateId}`);
    console.log(`   🎯 Score Achieved: ${result.score}/70`);
    console.log(`   📧 Email Delivered: ${result.emailId}`);
    console.log(`   📋 Position Used: ${result.positionUsed}`);
    
    console.log('\n🎯 Ready for Quick Testing:');
    console.log('   1. Visit: http://localhost:3000/apply');
    console.log('   2. Form will be pre-filled with test data');
    console.log('   3. Select a position and submit');
    console.log('   4. Check email: ashok.jaiswal@gmail.com');
    console.log('   5. Test Hireflix redirect and webhook');
    
    console.log('\n📧 Email Verification:');
    console.log('   • Check your Gmail inbox');
    console.log('   • Look for "Application Confirmed - Welcome to 59 Club Academy"');
    console.log('   • Verify branded HTML email with application details');
    console.log('   • Test social sharing buttons in email');
    
    console.log('\n⚠️  Remember:');
    console.log('   • Pre-filled data is for testing only');
    console.log('   • Remove hardcoded values before production');
    console.log('   • Test notice will appear on form');
    
  } else {
    console.log('❌ PRE-FILLED FORM TEST FAILED');
    console.log('Error:', result.error);
  }
}

// Run the test
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
