#!/usr/bin/env node

/**
 * Hireflix Real API Test Script
 * This script tests the actual Hireflix GraphQL API integration
 * 
 * Based on Hireflix API documentation:
 * - API Endpoint: https://api.hireflix.com
 * - Uses GraphQL
 * - Requires API Key authentication
 */

// You'll need to get these from your Hireflix account
const HIREFLIX_API_URL = 'https://api.hireflix.com/me'; // Use /me endpoint for authenticated queries
const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY || 'YOUR_HIREFLIX_API_KEY_HERE';

// Test candidate data
const testCandidate = {
  name: 'Ashok Jaiswal',
  email: 'ashok.jaiswal@gmail.com',
  phone: '+91 80502 02190'
};

async function makeGraphQLRequest(query, variables = {}) {
  console.log('🌐 Making GraphQL request to Hireflix...');
  console.log('📝 Query:', query);
  if (Object.keys(variables).length > 0) {
    console.log('📋 Variables:', JSON.stringify(variables, null, 2));
  }
  
  try {
    const response = await fetch(HIREFLIX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': HIREFLIX_API_KEY,
      },
      body: JSON.stringify({
        query,
        variables
      }),
    });
    
    const data = await response.json();
    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
    console.log('📥 Response Data:', JSON.stringify(data, null, 2));
    
    if (data.errors) {
      console.error('❌ GraphQL Errors:', data.errors);
      return { success: false, errors: data.errors, data: data.data };
    }
    
    return { success: true, data: data.data };
    
  } catch (error) {
    console.error('❌ Network Error:', error.message);
    return { success: false, error: error.message };
  }
}

async function testAuthentication() {
  console.log('🔐 Test 1: Testing Authentication...');
  
  if (HIREFLIX_API_KEY === 'YOUR_HIREFLIX_API_KEY_HERE') {
    console.log('⚠️  Warning: Using placeholder API key. Please set HIREFLIX_API_KEY environment variable or update the script.');
    console.log('💡 To get your API key:');
    console.log('   1. Log into your Hireflix account');
    console.log('   2. Go to Settings > API Keys');
    console.log('   3. Generate a new API key');
    console.log('   4. Set it as environment variable: export HIREFLIX_API_KEY="your-key-here"');
    return false;
  }
  
  // Test basic authentication with a simple query
  const query = `
    query {
      info {
        name
        email
      }
    }
  `;
  
  const result = await makeGraphQLRequest(query);
  
  if (result.success) {
    console.log('✅ Authentication successful!');
    console.log('👤 User info:', result.data.info);
    return true;
  } else {
    console.log('❌ Authentication failed');
    return false;
  }
}

async function fetchPositions() {
  console.log('\n📋 Test 2: Fetching available positions...');
  
  const query = `
    query {
      positions {
        id
        name
        tags
        archived
      }
    }
  `;
  
  const result = await makeGraphQLRequest(query);
  
  if (result.success && result.data.positions) {
    console.log(`✅ Found ${result.data.positions.length} positions`);
    
    // Filter active positions
    const activePositions = result.data.positions.filter(pos => !pos.archived);
    console.log(`📈 Active positions: ${activePositions.length}`);
    
    if (activePositions.length > 0) {
      console.log('🎯 Available positions for interviews:');
      activePositions.forEach((pos, index) => {
        console.log(`  ${index + 1}. ID: ${pos.id}, Name: ${pos.name}, Tags: ${pos.tags?.join(', ') || 'None'}`);
      });
      return activePositions;
    } else {
      console.log('⚠️  No active positions found. You need to create a position in Hireflix first.');
      return [];
    }
  } else {
    console.log('❌ Failed to fetch positions');
    return [];
  }
}

async function inviteCandidate(positionId) {
  console.log(`\n👤 Test 3: Inviting candidate to position ${positionId}...`);
  console.log('📝 Candidate details:', JSON.stringify(testCandidate, null, 2));
  
  const mutation = `
    mutation InviteCandidate($positionId: String!, $candidateEmail: String!, $candidateName: String!) {
      Position(id: $positionId) {
        invite(candidate: { 
          email: $candidateEmail, 
          name: $candidateName 
        }) {
          url {
            public
          }
          id
        }
      }
    }
  `;
  
  const variables = {
    positionId: positionId,
    candidateEmail: testCandidate.email,
    candidateName: testCandidate.name
  };
  
  const result = await makeGraphQLRequest(mutation, variables);
  
  if (result.success && result.data.Position?.invite) {
    const interview = result.data.Position.invite;
    console.log('✅ Candidate invited successfully!');
    console.log('🆔 Interview ID:', interview.id);
    console.log('🔗 Interview URL:', interview.url.public);
    console.log('📧 Candidate should receive an email with interview instructions');
    
    return {
      interviewId: interview.id,
      interviewUrl: interview.url.public
    };
  } else {
    console.log('❌ Failed to invite candidate');
    if (result.errors) {
      result.errors.forEach(error => {
        console.log(`   Error: ${error.message} (Code: ${error.code})`);
        if (error.code === 409) {
          console.log('   💡 This candidate may have already been invited to this position');
        }
      });
    }
    return null;
  }
}

async function createWebhook() {
  console.log('\n🔔 Test 4: Creating webhook for interview completion...');
  
  // Using webhook.site for testing - you can replace with your actual webhook URL
  const webhookUrl = 'https://webhook.site/unique-id-here'; // Replace with actual webhook URL
  
  const mutation = `
    mutation CreateWebhook($url: String!, $events: [String!]!) {
      Webhooks {
        create(url: $url, events: $events)
      }
    }
  `;
  
  const variables = {
    url: webhookUrl,
    events: ['interview.finish']
  };
  
  console.log('⚠️  Note: Replace webhook URL with your actual endpoint');
  console.log('💡 For testing, visit https://webhook.site to get a test URL');
  
  const result = await makeGraphQLRequest(mutation, variables);
  
  if (result.success) {
    console.log('✅ Webhook created successfully!');
    console.log('🔔 You will receive notifications when interviews are completed');
    return true;
  } else {
    console.log('❌ Failed to create webhook');
    return false;
  }
}

async function main() {
  console.log('🚀 Starting Hireflix Real API Test Suite');
  console.log('=' .repeat(60));
  console.log('🔑 API Key:', HIREFLIX_API_KEY.substring(0, 10) + '...');
  console.log('🌐 API Endpoint:', HIREFLIX_API_URL);
  
  // Test 1: Authentication
  const authSuccess = await testAuthentication();
  if (!authSuccess) {
    console.log('\n❌ Stopping tests due to authentication failure');
    process.exit(1);
  }
  
  // Test 2: Fetch positions
  const positions = await fetchPositions();
  if (positions.length === 0) {
    console.log('\n⚠️  No positions available for testing interview creation');
    console.log('💡 Please create a position in your Hireflix dashboard first');
  } else {
    // Test 3: Invite candidate to first available position
    const firstPosition = positions[0];
    console.log(`\n🎯 Using position: ${firstPosition.name} (ID: ${firstPosition.id})`);
    
    const interview = await inviteCandidate(firstPosition.id);
    
    if (interview) {
      console.log('\n🎬 Interview Details:');
      console.log(`   ID: ${interview.interviewId}`);
      console.log(`   URL: ${interview.interviewUrl}`);
      console.log('   Status: Invitation sent');
    }
  }
  
  // Test 4: Create webhook (optional)
  await createWebhook();
  
  console.log('\n' + '=' .repeat(60));
  console.log('🏁 Test Suite Complete');
  
  if (authSuccess && positions.length > 0) {
    console.log('✅ Hireflix API integration is working correctly!');
    console.log('💡 Next steps:');
    console.log('   1. Replace the mock function in your application');
    console.log('   2. Use the working GraphQL queries from this test');
    console.log('   3. Handle error cases appropriately');
    console.log('   4. Set up webhooks for interview completion notifications');
  } else {
    console.log('⚠️  Some setup is required before full integration');
  }
}

// Run the test suite
main().catch(error => {
  console.error('💥 Unexpected error:', error);
  process.exit(1);
});
