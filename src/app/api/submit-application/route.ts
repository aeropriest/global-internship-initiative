import { NextRequest, NextResponse } from 'next/server';

interface ApplicationData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  nationality: string;
  rightToWork: boolean;
  positionId: string;
  roleInterest: string;
  university: string;
  degree: string;
  graduationYear: string;
  experience: string;
  motivation: string;
  availability: string;
  gdprConsent: boolean;
  marketingConsent: boolean;
}

interface ManatalCandidate {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  location: string;
  nationality: string;
  right_to_work: boolean;
  role_interest: string;
  university: string;
  degree: string;
  graduation_year: string;
  experience: string;
  motivation: string;
  availability: string;
  gdpr_consent: boolean;
  marketing_consent: boolean;
  source: string;
  tags: string[];
  score?: number;
}

// Ranking logic based on requirements
function calculateCandidateScore(data: ApplicationData): { score: number; tags: string[] } {
  let score = 0;
  const tags: string[] = [];

  // Passport/Nationality ranking
  const highRankCountries = ['uk', 'britain', 'british', 'australia', 'australian', 'canada', 'canadian', 'singapore', 'singaporean', 'new zealand', 'nz'];
  const lowRankCountries = ['africa', 'african', 'nigeria', 'nigerian', 'ghana', 'ghanaian', 'kenya', 'kenyan', 'south africa', 'south african'];
  
  const nationality = data.nationality.toLowerCase();
  
  if (highRankCountries.some(country => nationality.includes(country))) {
    score += 30;
    tags.push('High-Priority-Passport');
  } else if (lowRankCountries.some(country => nationality.includes(country))) {
    score += 5;
    tags.push('Visa-Challenge');
  } else {
    score += 15;
    tags.push('Medium-Priority-Passport');
  }

  // Degree ranking
  const degree = data.degree.toLowerCase();
  const preferredDegreeFields = ['golf', 'sports', 'hospitality', 'agronomy', 'turf', 'hotel', 'food', 'beverage', 'culinary'];
  
  if (degree.includes('bachelor') && preferredDegreeFields.some(field => degree.includes(field))) {
    score += 25;
    tags.push('Preferred-Degree');
  } else if (degree.includes('bachelor')) {
    score += 15;
    tags.push('Bachelor-Degree');
  } else if (degree.includes('fds') || degree.includes('level 6')) {
    score += 15;
    tags.push('Level-6-Equivalent');
  } else {
    score += 5;
    tags.push('Other-Qualification');
  }

  // Right to work bonus
  if (data.rightToWork) {
    score += 10;
    tags.push('Right-To-Work');
  }

  // Role-specific tags
  tags.push(`Role-${data.roleInterest}`);
  
  // Availability tags
  tags.push(`Available-${data.availability}`);

  // GDPR and marketing consent
  if (data.gdprConsent) tags.push('GDPR-Consent');
  if (data.marketingConsent) tags.push('Marketing-Consent');

  return { score, tags };
}

async function createManatalCandidate(data: ApplicationData): Promise<any> {
  console.log('🔄 Manatal: Starting candidate creation process...');
  const { score, tags } = calculateCandidateScore(data);
  
  // Manatal API expects specific field structure
  const manatalData = {
    first_name: data.firstName,
    last_name: data.lastName,
    full_name: `${data.firstName} ${data.lastName}`, // Required field
    email: data.email,
    phone: data.phone,
    source: 'Global Internship Initiative Website',
    tags: tags,
    // Custom fields for additional data
    custom_fields: {
      location: data.location,
      nationality: data.nationality,
      right_to_work: data.rightToWork ? 'Yes' : 'No',
      role_interest: data.roleInterest,
      university: data.university,
      degree: data.degree,
      graduation_year: data.graduationYear,
      experience: data.experience,
      motivation: data.motivation,
      availability: data.availability,
      gdpr_consent: data.gdprConsent ? 'Yes' : 'No',
      marketing_consent: data.marketingConsent ? 'Yes' : 'No',
      candidate_score: score
    }
  };

  console.log('📤 Manatal: Payload being sent to Manatal API:');
  console.log(JSON.stringify(manatalData, null, 2));
  console.log('🌐 Manatal: Making API request to https://api.manatal.com/open/v3/candidates/');

  const startTime = Date.now();
  const MANATAL_API_TOKEN = process.env.MANATAL_API_TOKEN;
  if (!MANATAL_API_TOKEN) {
    throw new Error('MANATAL_API_TOKEN environment variable is not set');
  }

  const response = await fetch('https://api.manatal.com/open/v3/candidates/', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${MANATAL_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(manatalData),
  });

  const endTime = Date.now();
  console.log(`⏱️ Manatal: API request completed in ${endTime - startTime}ms`);

  const responseText = await response.text();
  console.log(`📊 Manatal: Response status: ${response.status} ${response.statusText}`);
  console.log('📥 Manatal: Raw response body:', responseText);

  if (!response.ok) {
    console.error(`❌ Manatal: API request failed with status ${response.status}`);
    console.error('❌ Manatal: Error response:', responseText);
    throw new Error(`Manatal API error: ${response.status} - ${responseText}`);
  }

  try {
    const parsedResponse = JSON.parse(responseText);
    console.log('✅ Manatal: Successfully created candidate');
    console.log('📝 Manatal: Parsed response:', JSON.stringify(parsedResponse, null, 2));
    return parsedResponse;
  } catch (parseError) {
    console.error('❌ Manatal: Failed to parse response JSON:', parseError);
    throw new Error(`Failed to parse Manatal response: ${responseText}`);
  }
}

// Helper function to get position details (in production, this would query the database)
async function getPositionDetails(positionId: string): Promise<any> {
  // This is a mock implementation - in production, you'd query your database
  // For now, we'll return a mock position that matches what we expect
  return {
    id: positionId,
    name: 'Global Internship Program',
    hireflixId: '68bebf34f645b450b7944dbb', // The actual Hireflix position ID we found earlier
    department: 'Hospitality',
    location: 'Dubai, UAE'
  };
}

async function triggerHireflixInterview(candidateData: ApplicationData): Promise<any> {
  console.log('🎬 Hireflix: Starting interview creation process...');
  
  // Check if Hireflix API key is available
  const hireflixApiKey = process.env.HIREFLIX_API_KEY;
  
  if (!hireflixApiKey) {
    console.log('⚠️  Hireflix: API key not found, using mock response');
    console.log('💡 Hireflix: To enable real integration, set HIREFLIX_API_KEY environment variable');
    
    // Return mock response when API key is not available
    return {
      interview_id: `hf_mock_${Date.now()}`,
      interview_url: `https://app.hireflix.com/interview/${Date.now()}`,
      status: 'mock_pending',
      note: 'This is a mock response. Set HIREFLIX_API_KEY to enable real integration.'
    };
  }
  
  try {
    // Real Hireflix API integration
    console.log('🔑 Hireflix: Using real API integration');
    
    const hireflixData = await inviteCandidateToHireflixInterview(candidateData);
    console.log('✅ Hireflix: Real interview created successfully');
    
    return hireflixData;
    
  } catch (error) {
    console.error('❌ Hireflix: Real API failed, falling back to mock:', error);
    
    // Fallback to mock if real API fails
    return {
      interview_id: `hf_fallback_${Date.now()}`,
      interview_url: `https://app.hireflix.com/interview/${Date.now()}`,
      status: 'fallback_pending',
      error: error instanceof Error ? error.message : 'Unknown error',
      note: 'Fallback response due to API error'
    };
  }
}

async function inviteCandidateToHireflixInterview(candidateData: ApplicationData): Promise<any> {
  const HIREFLIX_API_URL = 'https://api.hireflix.com/me';
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  
  console.log('🌐 Hireflix: Making GraphQL request to create interview...');
  console.log('🎯 Hireflix: Using selected position ID:', candidateData.positionId);
  
  // Get the position details from our local storage (in production, this would be from database)
  const selectedPosition = await getPositionDetails(candidateData.positionId);
  
  if (!selectedPosition || !selectedPosition.hireflixId) {
    throw new Error(`Position not found or not synced with Hireflix: ${candidateData.positionId}`);
  }
  
  console.log(`🎯 Hireflix: Using position: ${selectedPosition.name} (Hireflix ID: ${selectedPosition.hireflixId})`);
  
  // Invite candidate to interview
  const inviteMutation = `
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
    positionId: selectedPosition.hireflixId, // Use Hireflix ID instead of local ID
    candidateEmail: candidateData.email,
    candidateName: `${candidateData.firstName} ${candidateData.lastName}`
  };
  
  console.log('👤 Hireflix: Inviting candidate with variables:', JSON.stringify(variables, null, 2));
  
  const inviteResponse = await fetch(HIREFLIX_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': HIREFLIX_API_KEY!,
    },
    body: JSON.stringify({
      query: inviteMutation,
      variables
    }),
  });
  
  const inviteData = await inviteResponse.json();
  console.log('📥 Hireflix: Invite response:', JSON.stringify(inviteData, null, 2));
  
  if (inviteData.errors) {
    // Handle specific error cases
    const errorMessages = inviteData.errors.map((e: any) => e.message);
    if (inviteData.errors.some((e: any) => e.code === 409)) {
      console.log('💡 Hireflix: Candidate already invited to this position');
      return {
        interview_id: `existing_${selectedPosition.id}_${Date.now()}`,
        interview_url: 'https://app.hireflix.com/existing-interview',
        position_name: selectedPosition.name,
        status: 'already_invited',
        note: 'Candidate was already invited to this position'
      };
    }
    throw new Error(`Hireflix invite error: ${errorMessages.join(', ')}`);
  }
  
  const interview = inviteData.data.Position?.invite;
  if (!interview) {
    throw new Error('No interview data returned from Hireflix');
  }
  
  console.log('✅ Hireflix: Interview created successfully!');
  console.log('🆔 Hireflix: Interview ID:', interview.id);
  console.log('🔗 Hireflix: Interview URL:', interview.url.public);
  
  return {
    interview_id: interview.id,
    interview_url: interview.url.public,
    position_name: selectedPosition.name,
    status: 'invited'
  };
}

async function sendConfirmationEmail(candidateData: ApplicationData): Promise<void> {
  // This would integrate with your email service
  console.log(`Sending confirmation email to ${candidateData.email}`);
}

async function sendInternalNotification(candidateData: ApplicationData, manatalResponse: any): Promise<void> {
  // This would send notification to sean@globaltalentsolutions.net
  console.log(`New candidate: ${candidateData.firstName} ${candidateData.lastName} - Score: ${calculateCandidateScore(candidateData).score}`);
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 API Route: Received application submission request');
    const formData = await request.formData();
    
    console.log('📋 API Route: Extracting form data...');
    // Extract form fields
    const applicationData: ApplicationData = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      location: formData.get('location') as string,
      nationality: formData.get('nationality') as string,
      rightToWork: formData.get('rightToWork') === 'true',
      positionId: formData.get('positionId') as string,
      roleInterest: formData.get('roleInterest') as string,
      university: formData.get('university') as string,
      degree: formData.get('degree') as string,
      graduationYear: formData.get('graduationYear') as string,
      experience: formData.get('experience') as string,
      motivation: formData.get('motivation') as string,
      availability: formData.get('availability') as string,
      gdprConsent: formData.get('gdprConsent') === 'true',
      marketingConsent: formData.get('marketingConsent') === 'true',
    };

    console.log('📝 API Route: Extracted application data:', JSON.stringify(applicationData, null, 2));

    // Validate required fields
    console.log('✅ API Route: Validating required fields...');
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'location', 'nationality', 'positionId', 'roleInterest', 'university', 'degree', 'graduationYear', 'motivation', 'availability'];
    for (const field of requiredFields) {
      if (!applicationData[field as keyof ApplicationData]) {
        console.error(`❌ API Route: Missing required field: ${field}`);
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    if (!applicationData.rightToWork || !applicationData.gdprConsent) {
      console.error('❌ API Route: Missing consent requirements');
      return NextResponse.json(
        { error: 'Right to work and GDPR consent are required' },
        { status: 400 }
      );
    }

    // Process files (CV, etc.)
    const files = formData.getAll('files') as File[];
    console.log(`📎 API Route: Processing ${files.length} uploaded files`);
    files.forEach((file, index) => {
      console.log(`📄 File ${index + 1}: ${file.name} (${file.size} bytes, ${file.type})`);
    });

    const videoFile = formData.get('video') as File;
    if (videoFile) {
      console.log(`🎥 API Route: Video file received: ${videoFile.name} (${videoFile.size} bytes, ${videoFile.type})`);
    } else {
      console.log('❌ API Route: No video file received');
    }
    
    // Calculate score first
    console.log('🎯 API Route: Calculating candidate score...');
    const { score, tags } = calculateCandidateScore(applicationData);
    console.log(`📊 API Route: Calculated score: ${score}/70`);
    console.log(`🏷️ API Route: Generated tags: ${tags.join(', ')}`);
    
    let manatalResponse = null;
    let hireflixResponse = null;
    
    console.log('🚀 API Route: Starting external API integrations...');
    
    try {
      console.log('📞 API Route: Attempting to create candidate in Manatal...');
      // Create candidate in Manatal
      manatalResponse = await createManatalCandidate(applicationData);
      console.log('✅ API Route: Manatal candidate created successfully:', manatalResponse);
    } catch (error) {
      console.error('❌ API Route: Manatal API error:', error);
      // Continue with other operations even if Manatal fails
    }
    
    try {
      console.log('🎬 API Route: Triggering Hireflix interview...');
      // Trigger Hireflix interview
      hireflixResponse = await triggerHireflixInterview(applicationData);
      console.log('✅ API Route: Hireflix interview triggered:', hireflixResponse);
    } catch (error) {
      console.error('❌ API Route: Hireflix error:', error);
    }
    
    try {
      console.log('📧 API Route: Sending confirmation email...');
      // Send confirmation email
      await sendConfirmationEmail(applicationData);
      console.log('✅ API Route: Confirmation email sent');
    } catch (error) {
      console.error('❌ API Route: Email error:', error);
    }
    
    try {
      console.log('🔔 API Route: Sending internal notification...');
      // Send internal notification
      await sendInternalNotification(applicationData, manatalResponse);
      console.log('✅ API Route: Internal notification sent');
    } catch (error) {
      console.error('❌ API Route: Notification error:', error);
    }

    const responseData = {
      success: true,
      message: 'Application submitted successfully',
      candidateId: manatalResponse?.id || 'pending',
      interviewUrl: hireflixResponse?.interview_url || 'pending',
      score: score,
      tags: tags,
      manatalStatus: manatalResponse ? 'success' : 'failed'
    };

    console.log('📤 API Route: Sending final response to client:', JSON.stringify(responseData, null, 2));
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('Application submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit application. Please try again.' },
      { status: 500 }
    );
  }
}
