#!/usr/bin/env node

/**
 * Full Application Test Script
 * Tests the complete application flow including both Manatal and Hireflix integrations
 */

const FormData = require('form-data');
const fetch = require('node-fetch');
const fs = require('fs');

const API_URL = 'http://localhost:3002/api/submit-application';

// Test application data
const testApplication = {
  firstName: 'Test',
  lastName: 'Candidate',
  email: 'test.candidate@example.com',
  phone: '+1 555 123 4567',
  location: 'New York, USA',
  nationality: 'American',
  rightToWork: 'true',
  roleInterest: 'golf-ops-hospitality',
  university: 'Test University',
  degree: 'Bachelor of Hospitality Management',
  graduationYear: '2024',
  experience: 'Previous experience in customer service and hospitality',
  motivation: 'I am passionate about golf and hospitality industry and want to gain international experience',
  availability: '6-months',
  gdprConsent: 'true',
  marketingConsent: 'true'
};

async function testFullApplication() {
  console.log('🚀 Testing Full Application Integration');
  console.log('=' .repeat(60));
  console.log('🌐 API Endpoint:', API_URL);
  console.log('📝 Test Candidate:', JSON.stringify(testApplication, null, 2));
  
  try {
    // Create form data
    const formData = new FormData();
    
    // Add all form fields
    Object.entries(testApplication).forEach(([key, value]) => {
      formData.append(key, value);
      console.log(`📋 Added field: ${key} = ${value}`);
    });
    
    // Create a simple test file (CV)
    const testCV = Buffer.from('This is a test CV document for integration testing.');
    formData.append('files', testCV, {
      filename: 'test-cv.txt',
      contentType: 'text/plain'
    });
    console.log('📎 Added test CV file');
    
    console.log('\n🌐 Sending request to application API...');
    const startTime = Date.now();
    
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders()
    });
    
    const endTime = Date.now();
    console.log(`⏱️ Request completed in ${endTime - startTime}ms`);
    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
    
    const result = await response.json();
    console.log('\n📥 Complete API Response:');
    console.log(JSON.stringify(result, null, 2));
    
    if (response.ok && result.success) {
      console.log('\n✅ APPLICATION SUBMITTED SUCCESSFULLY!');
      console.log('📊 Results Summary:');
      console.log(`   🎯 Candidate Score: ${result.score}/70`);
      console.log(`   🏷️ Tags: ${result.tags?.join(', ')}`);
      console.log(`   👤 Manatal Status: ${result.manatalStatus}`);
      console.log(`   🆔 Candidate ID: ${result.candidateId}`);
      console.log(`   🎬 Interview URL: ${result.interviewUrl}`);
      
      // Check integration statuses
      if (result.manatalStatus === 'success') {
        console.log('   ✅ Manatal: Real candidate created');
      } else {
        console.log('   ❌ Manatal: Failed to create candidate');
      }
      
      if (result.interviewUrl && !result.interviewUrl.includes('fallback') && !result.interviewUrl.includes('mock')) {
        console.log('   ✅ Hireflix: Real interview created');
      } else {
        console.log('   ⚠️  Hireflix: Using fallback/mock (position needs configuration)');
      }
      
      return {
        success: true,
        manatalWorking: result.manatalStatus === 'success',
        hireflixWorking: result.interviewUrl && !result.interviewUrl.includes('fallback') && !result.interviewUrl.includes('mock'),
        score: result.score,
        candidateId: result.candidateId
      };
      
    } else {
      console.log('\n❌ APPLICATION SUBMISSION FAILED');
      console.log('Error:', result.error || 'Unknown error');
      return { success: false, error: result.error };
    }
    
  } catch (error) {
    console.error('\n💥 Network or parsing error:', error.message);
    return { success: false, error: error.message };
  }
}

async function checkServerStatus() {
  console.log('🔍 Checking server status...');
  
  try {
    const response = await fetch('http://localhost:3002', { method: 'HEAD' });
    if (response.ok) {
      console.log('✅ Server is running on port 3002');
      return true;
    } else {
      console.log('❌ Server responded with error:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Server is not accessible:', error.message);
    console.log('💡 Make sure to run: npm run dev');
    return false;
  }
}

async function main() {
  console.log('🧪 Full Application Integration Test');
  console.log('=' .repeat(60));
  
  // Check server status first
  const serverOk = await checkServerStatus();
  if (!serverOk) {
    console.log('\n❌ Cannot proceed without server running');
    process.exit(1);
  }
  
  // Run the test
  const result = await testFullApplication();
  
  console.log('\n' + '=' .repeat(60));
  console.log('🏁 Test Complete');
  
  if (result.success) {
    console.log('✅ Overall Status: SUCCESS');
    console.log(`📊 Integration Status:`);
    console.log(`   Manatal: ${result.manatalWorking ? '✅ Working' : '❌ Failed'}`);
    console.log(`   Hireflix: ${result.hireflixWorking ? '✅ Working' : '⚠️ Needs Setup'}`);
    
    if (result.manatalWorking && result.hireflixWorking) {
      console.log('\n🎉 BOTH INTEGRATIONS WORKING PERFECTLY!');
    } else if (result.manatalWorking) {
      console.log('\n🎯 Manatal working, Hireflix needs position configuration');
      console.log('💡 See COMPLETE_HIREFLIX_SETUP.md for next steps');
    } else {
      console.log('\n⚠️ Some integrations need attention');
    }
  } else {
    console.log('❌ Overall Status: FAILED');
    console.log('Error:', result.error);
  }
}

// Run the test
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
