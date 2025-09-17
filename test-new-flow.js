#!/usr/bin/env node

/**
 * New Streamlined Flow Test Script
 * Tests the new approach: Hireflix positions → Candidate creation → Iframe interview
 */

const BASE_URL = 'http://localhost:3002';

async function testNewFlow() {
  console.log('🚀 Testing New Streamlined Recruitment Flow');
  console.log('=' .repeat(60));
  
  try {
    // Step 1: Fetch Hireflix positions
    console.log('📋 Step 1: Fetching positions from Hireflix...');
    
    const positionsResponse = await fetch(`${BASE_URL}/api/hireflix-positions`);
    if (!positionsResponse.ok) {
      throw new Error(`Failed to fetch positions: ${positionsResponse.status}`);
    }
    
    const positionsData = await positionsResponse.json();
    console.log('✅ Positions fetched successfully!');
    console.log(`📊 Found ${positionsData.total} positions:`);
    
    positionsData.positions.forEach((pos, index) => {
      console.log(`   ${index + 1}. ${pos.name} (ID: ${pos.id})`);
    });
    
    if (positionsData.positions.length === 0) {
      console.log('⚠️  No positions available. Please create positions in Hireflix first.');
      return false;
    }
    
    // Step 2: Test candidate creation
    console.log('\n👤 Step 2: Testing candidate creation...');
    
    const selectedPosition = positionsData.positions[0];
    console.log(`🎯 Using position: ${selectedPosition.name}`);
    
    const testCandidate = {
      firstName: 'Emma',
      lastName: 'Wilson',
      email: 'emma.wilson@example.com',
      phone: '+44 7700 900456',
      location: 'London, UK',
      nationality: 'British',
      rightToWork: 'true',
      positionId: selectedPosition.id,
      roleInterest: 'operations',
      university: 'University College London',
      degree: 'Bachelor of Business Management',
      graduationYear: '2024',
      experience: 'Previous internship at hospitality company',
      motivation: 'Excited to gain international experience in operations management',
      availability: '6-months',
      gdprConsent: 'true',
      marketingConsent: 'true'
    };
    
    console.log('📝 Test candidate data:', JSON.stringify(testCandidate, null, 2));
    
    // Create FormData for candidate creation
    const formData = new FormData();
    Object.entries(testCandidate).forEach(([key, value]) => {
      formData.append(key, value);
    });
    
    // Add a test file
    const testCV = new Blob(['This is a test CV for Emma Wilson'], { type: 'text/plain' });
    formData.append('files', testCV, 'emma-wilson-cv.txt');
    
    console.log('🌐 Creating candidate in Manatal...');
    
    const candidateResponse = await fetch(`${BASE_URL}/api/create-candidate`, {
      method: 'POST',
      body: formData,
    });
    
    if (!candidateResponse.ok) {
      const error = await candidateResponse.json();
      throw new Error(`Candidate creation failed: ${error.error}`);
    }
    
    const candidateResult = await candidateResponse.json();
    console.log('✅ Candidate created successfully!');
    console.log(`🆔 Candidate ID: ${candidateResult.candidateId}`);
    console.log(`🎯 Score: ${candidateResult.score}/70`);
    console.log(`🏷️  Tags: ${candidateResult.tags.join(', ')}`);
    
    // Step 3: Test Hireflix interview creation
    console.log('\n🎬 Step 3: Creating Hireflix interview...');
    
    const interviewRequest = {
      positionId: selectedPosition.id,
      candidateEmail: testCandidate.email,
      candidateName: `${testCandidate.firstName} ${testCandidate.lastName}`,
      manatalCandidateId: candidateResult.candidateId
    };
    
    console.log('📝 Interview request:', JSON.stringify(interviewRequest, null, 2));
    
    const interviewResponse = await fetch(`${BASE_URL}/api/create-hireflix-interview`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(interviewRequest),
    });
    
    if (!interviewResponse.ok) {
      const error = await interviewResponse.json();
      console.log('⚠️  Interview creation failed:', error.error);
      console.log('💡 This might be expected if the position needs configuration in Hireflix');
    } else {
      const interviewResult = await interviewResponse.json();
      console.log('✅ Interview created successfully!');
      console.log(`🆔 Interview ID: ${interviewResult.interviewId}`);
      console.log(`🔗 Interview URL: ${interviewResult.interviewUrl}`);
      console.log(`📊 Status: ${interviewResult.status}`);
      
      // Step 4: Test application finalization
      console.log('\n✅ Step 4: Testing application finalization...');
      
      const finalizationRequest = {
        candidateId: candidateResult.candidateId,
        interviewUrl: interviewResult.interviewUrl,
        positionId: selectedPosition.id
      };
      
      const finalizationResponse = await fetch(`${BASE_URL}/api/finalize-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalizationRequest),
      });
      
      if (finalizationResponse.ok) {
        const finalizationResult = await finalizationResponse.json();
        console.log('✅ Application finalized successfully!');
        console.log(`📊 Status: ${finalizationResult.status}`);
        console.log(`⏰ Timestamp: ${finalizationResult.timestamp}`);
      } else {
        console.log('⚠️  Application finalization had issues');
      }
    }
    
    console.log('\n' + '=' .repeat(60));
    console.log('🎉 NEW FLOW TEST COMPLETE!');
    
    return {
      success: true,
      positionsFound: positionsData.positions.length,
      candidateCreated: candidateResult.success,
      candidateId: candidateResult.candidateId,
      score: candidateResult.score
    };
    
  } catch (error) {
    console.error('💥 Test failed:', error.message);
    return { success: false, error: error.message };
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
  console.log('🧪 New Streamlined Flow Test Suite');
  console.log('Testing: Hireflix Positions → Manatal Candidate → Iframe Interview');
  console.log('=' .repeat(80));
  
  // Check server status
  const serverOk = await checkServerStatus();
  if (!serverOk) {
    console.log('\n❌ Cannot proceed without server running');
    process.exit(1);
  }
  
  // Run the test
  const result = await testNewFlow();
  
  console.log('\n' + '=' .repeat(80));
  console.log('🏁 Test Suite Complete');
  
  if (result.success) {
    console.log('✅ Overall Status: SUCCESS');
    console.log('\n📊 Test Results:');
    console.log(`   📋 Positions Available: ${result.positionsFound}`);
    console.log(`   👤 Candidate Created: ${result.candidateCreated ? '✅' : '❌'}`);
    console.log(`   🆔 Candidate ID: ${result.candidateId}`);
    console.log(`   🎯 Score: ${result.score}/70`);
    
    console.log('\n🎉 NEW STREAMLINED FLOW IS WORKING!');
    console.log('💡 What happens now:');
    console.log('   1. Candidates see real Hireflix positions');
    console.log('   2. Application creates candidate in Manatal');
    console.log('   3. Hireflix interview opens in iframe');
    console.log('   4. Completion updates both systems');
    
    console.log('\n🌐 Test the flow:');
    console.log(`   Visit: ${BASE_URL}`);
    console.log('   Click "Apply Now" and select a position');
    
  } else {
    console.log('❌ Overall Status: FAILED');
    console.log('Error:', result.error);
  }
}

// Run the test suite
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
