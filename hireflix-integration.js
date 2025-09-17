/**
 * Real Hireflix API Integration
 * This module provides functions to integrate with the Hireflix GraphQL API
 */

const HIREFLIX_API_URL = 'https://api.hireflix.com';
const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;

/**
 * Make a GraphQL request to Hireflix API
 */
async function makeHireflixRequest(query, variables = {}) {
  if (!HIREFLIX_API_KEY) {
    throw new Error('HIREFLIX_API_KEY environment variable is not set');
  }

  console.log('🎬 Hireflix: Making GraphQL request...');
  console.log('📝 Hireflix: Query:', query);
  
  const response = await fetch(HIREFLIX_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${HIREFLIX_API_KEY}`,
    },
    body: JSON.stringify({
      query,
      variables
    }),
  });

  const data = await response.json();
  console.log(`📊 Hireflix: Response status: ${response.status}`);
  console.log('📥 Hireflix: Response data:', JSON.stringify(data, null, 2));

  if (data.errors) {
    console.error('❌ Hireflix: GraphQL errors:', data.errors);
    throw new Error(`Hireflix API error: ${data.errors.map(e => e.message).join(', ')}`);
  }

  return data.data;
}

/**
 * Get available positions from Hireflix
 */
async function getHireflixPositions() {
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

  const data = await makeHireflixRequest(query);
  
  // Filter out archived positions
  const activePositions = data.positions.filter(pos => !pos.archived);
  console.log(`📋 Hireflix: Found ${activePositions.length} active positions`);
  
  return activePositions;
}

/**
 * Find the best matching position for a candidate based on their role interest
 */
async function findMatchingPosition(roleInterest) {
  const positions = await getHireflixPositions();
  
  if (positions.length === 0) {
    throw new Error('No active positions found in Hireflix');
  }

  // Try to find a position that matches the role interest
  const roleKeywords = {
    'golf-ops-hospitality': ['golf', 'hospitality', 'operations', 'guest', 'service'],
    'agronomy': ['agronomy', 'turf', 'grounds', 'maintenance', 'landscaping'],
    'fb': ['food', 'beverage', 'kitchen', 'restaurant', 'culinary', 'chef']
  };

  const keywords = roleKeywords[roleInterest] || [];
  
  // Find position with matching keywords in name or tags
  let matchingPosition = positions.find(pos => {
    const positionText = `${pos.name} ${pos.tags?.join(' ')}`.toLowerCase();
    return keywords.some(keyword => positionText.includes(keyword));
  });

  // If no specific match, use the first available position
  if (!matchingPosition) {
    matchingPosition = positions[0];
    console.log(`🎯 Hireflix: No specific match found for ${roleInterest}, using default position: ${matchingPosition.name}`);
  } else {
    console.log(`🎯 Hireflix: Found matching position: ${matchingPosition.name}`);
  }

  return matchingPosition;
}

/**
 * Invite a candidate to a Hireflix interview
 */
async function inviteCandidateToInterview(candidateData) {
  console.log('🎬 Hireflix: Starting interview invitation process...');
  console.log('👤 Hireflix: Candidate data:', JSON.stringify(candidateData, null, 2));

  try {
    // Find appropriate position
    const position = await findMatchingPosition(candidateData.roleInterest);
    console.log(`📋 Hireflix: Using position: ${position.name} (ID: ${position.id})`);

    // Invite candidate
    const mutation = `
      mutation InviteCandidate($positionId: ID!, $candidateEmail: String!, $candidateName: String!) {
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
      positionId: position.id,
      candidateEmail: candidateData.email,
      candidateName: `${candidateData.firstName} ${candidateData.lastName}`
    };

    const data = await makeHireflixRequest(mutation, variables);

    if (data.Position?.invite) {
      const interview = data.Position.invite;
      console.log('✅ Hireflix: Candidate invited successfully!');
      console.log('🆔 Hireflix: Interview ID:', interview.id);
      console.log('🔗 Hireflix: Interview URL:', interview.url.public);

      return {
        interview_id: interview.id,
        interview_url: interview.url.public,
        position_name: position.name,
        status: 'invited'
      };
    } else {
      throw new Error('No interview data returned from Hireflix');
    }

  } catch (error) {
    console.error('❌ Hireflix: Error inviting candidate:', error);
    
    // Handle specific error cases
    if (error.message.includes('409')) {
      console.log('💡 Hireflix: Candidate may have already been invited');
      return {
        interview_id: `existing_${Date.now()}`,
        interview_url: 'https://app.hireflix.com/existing-interview',
        status: 'already_invited',
        error: 'Candidate already invited to this position'
      };
    }
    
    throw error;
  }
}

/**
 * Create a webhook to receive interview completion notifications
 */
async function createInterviewWebhook(webhookUrl) {
  console.log('🔔 Hireflix: Creating interview completion webhook...');
  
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

  try {
    const data = await makeHireflixRequest(mutation, variables);
    console.log('✅ Hireflix: Webhook created successfully');
    return data.Webhooks.create;
  } catch (error) {
    console.error('❌ Hireflix: Failed to create webhook:', error);
    throw error;
  }
}

module.exports = {
  inviteCandidateToInterview,
  getHireflixPositions,
  findMatchingPosition,
  createInterviewWebhook,
  makeHireflixRequest
};
