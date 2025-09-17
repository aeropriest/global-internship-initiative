#!/usr/bin/env node

/**
 * Manatal API Test Script
 * This script tests the Manatal API connectivity and creates a test candidate
 */

const API_TOKEN = process.env.MANATAL_API_TOKEN || '51ce36b3ac06f113f418f0e0f47391e7471090c7';
const MANATAL_BASE_URL = 'https://api.manatal.com/open/v3';

// Test candidate data
const testCandidate = {
  first_name: 'Ashok',
  last_name: 'Jaiswal',
  full_name: 'Ashok Jaiswal', // Required field
  email: 'ashok.jaiswal@gmail.com',
  phone: '+91 80502 02190',
  source: 'Global Internship Initiative Website - Test',
  tags: [
    'Medium-Priority-Passport',
    'Other-Qualification', 
    'Right-To-Work',
    'Role-golf-ops-hospitality',
    'Available-3-months',
    'GDPR-Consent',
    'Marketing-Consent'
  ],
  custom_fields: {
    location: 'Hong Kong',
    nationality: 'Indian',
    right_to_work: 'Yes',
    role_interest: 'golf-ops-hospitality',
    university: 'HKUST',
    degree: 'MASTERS',
    graduation_year: '2024',
    experience: 'TO LEARN',
    motivation: 'TO LEARN',
    availability: '3-months',
    gdpr_consent: 'Yes',
    marketing_consent: 'Yes',
    candidate_score: 30
  }
};

async function testManatalConnection() {
  console.log('🔍 Testing Manatal API Connection...');
  console.log('🌐 Base URL:', MANATAL_BASE_URL);
  console.log('🔑 Using API Token:', API_TOKEN.substring(0, 10) + '...');
  
  try {
    // Test 1: Check API connectivity with a simple GET request
    console.log('\n📡 Test 1: Checking API connectivity...');
    const testResponse = await fetch(`${MANATAL_BASE_URL}/candidates/`, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`📊 GET Response Status: ${testResponse.status} ${testResponse.statusText}`);
    
    if (testResponse.ok) {
      const data = await testResponse.json();
      console.log('✅ API Connection successful!');
      console.log(`📈 Found ${data.count || 0} existing candidates`);
    } else {
      const errorText = await testResponse.text();
      console.error('❌ API Connection failed:', errorText);
      return false;
    }
    
  } catch (error) {
    console.error('❌ Network error:', error.message);
    return false;
  }
  
  return true;
}

async function createTestCandidate() {
  console.log('\n👤 Test 2: Creating test candidate...');
  console.log('📝 Candidate data:', JSON.stringify(testCandidate, null, 2));
  
  try {
    const startTime = Date.now();
    const response = await fetch(`${MANATAL_BASE_URL}/candidates/`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testCandidate),
    });
    
    const endTime = Date.now();
    console.log(`⏱️ Request completed in ${endTime - startTime}ms`);
    console.log(`📊 POST Response Status: ${response.status} ${response.statusText}`);
    
    const responseText = await response.text();
    console.log('📥 Raw Response:', responseText);
    
    if (response.ok) {
      const candidateData = JSON.parse(responseText);
      console.log('✅ Candidate created successfully!');
      console.log('🆔 Candidate ID:', candidateData.id);
      console.log('📧 Email:', candidateData.email);
      console.log('🏷️ Tags:', candidateData.tags);
      return candidateData;
    } else {
      console.error('❌ Failed to create candidate');
      console.error('📄 Error response:', responseText);
      
      // Try to parse error details
      try {
        const errorData = JSON.parse(responseText);
        console.error('🔍 Error details:', JSON.stringify(errorData, null, 2));
      } catch (parseError) {
        console.error('🔍 Could not parse error response as JSON');
      }
      
      return null;
    }
    
  } catch (error) {
    console.error('❌ Network error during candidate creation:', error.message);
    return null;
  }
}

async function searchForCandidate(email) {
  console.log(`\n🔍 Test 3: Searching for candidate with email: ${email}`);
  
  try {
    const response = await fetch(`${MANATAL_BASE_URL}/candidates/?search=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`📊 Search Response Status: ${response.status} ${response.statusText}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log(`📈 Found ${data.count || 0} candidates matching "${email}"`);
      
      if (data.results && data.results.length > 0) {
        console.log('👥 Matching candidates:');
        data.results.forEach((candidate, index) => {
          console.log(`  ${index + 1}. ID: ${candidate.id}, Name: ${candidate.first_name} ${candidate.last_name}, Email: ${candidate.email}`);
        });
      }
      
      return data.results || [];
    } else {
      const errorText = await response.text();
      console.error('❌ Search failed:', errorText);
      return [];
    }
    
  } catch (error) {
    console.error('❌ Network error during search:', error.message);
    return [];
  }
}

async function main() {
  console.log('🚀 Starting Manatal API Test Suite');
  console.log('=' .repeat(50));
  
  // Test API connection
  const connectionOk = await testManatalConnection();
  if (!connectionOk) {
    console.log('\n❌ Stopping tests due to connection failure');
    process.exit(1);
  }
  
  // Search for existing candidate first
  const existingCandidates = await searchForCandidate(testCandidate.email);
  
  // Create test candidate
  const newCandidate = await createTestCandidate();
  
  // Search again to verify creation
  if (newCandidate) {
    console.log('\n🔍 Verifying candidate was created...');
    await searchForCandidate(testCandidate.email);
  }
  
  console.log('\n' + '=' .repeat(50));
  console.log('🏁 Test Suite Complete');
  
  if (newCandidate) {
    console.log('✅ All tests passed! Manatal API is working correctly.');
  } else {
    console.log('❌ Some tests failed. Check the logs above for details.');
    process.exit(1);
  }
}

// Run the test suite
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
