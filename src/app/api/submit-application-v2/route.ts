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
  university: string;
  degree: string;
  graduationYear: string;
  experience: string;
  motivation: string;
  availability: string;
  gdprConsent: boolean;
  marketingConsent: boolean;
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

  // Role-specific tags based on position
  const positionName = data.positionId; // We'll enhance this later
  tags.push('Applied-Via-Website');
  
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
  
  const MANATAL_API_TOKEN = process.env.MANATAL_API_TOKEN;
  if (!MANATAL_API_TOKEN) {
    throw new Error('MANATAL_API_TOKEN environment variable is not set');
  }
  
  // Manatal API expects specific field structure
  const manatalData = {
    first_name: data.firstName,
    last_name: data.lastName,
    full_name: `${data.firstName} ${data.lastName}`, // Required field
    email: data.email,
    phone: data.phone,
    source: 'Global Internship Initiative Website V2',
    tags: tags,
    // Custom fields for additional data
    custom_fields: {
      location: data.location,
      nationality: data.nationality,
      right_to_work: data.rightToWork ? 'Yes' : 'No',
      hireflix_position_id: data.positionId,
      university: data.university,
      degree: data.degree,
      graduation_year: data.graduationYear,
      experience: data.experience,
      motivation: data.motivation,
      availability: data.availability,
      gdpr_consent: data.gdprConsent ? 'Yes' : 'No',
      marketing_consent: data.marketingConsent ? 'Yes' : 'No',
      candidate_score: score,
      application_flow: 'V2 - Direct Hireflix Navigation'
    }
  };

  console.log('📤 Manatal: Creating candidate...');
  console.log('🌐 Manatal: Making API request to https://api.manatal.com/open/v3/candidates/');

  const startTime = Date.now();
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

  if (!response.ok) {
    console.error(`❌ Manatal: API request failed with status ${response.status}`);
    console.error('❌ Manatal: Error response:', responseText);
    throw new Error(`Manatal API error: ${response.status} - ${responseText}`);
  }

  try {
    const parsedResponse = JSON.parse(responseText);
    console.log('✅ Manatal: Successfully created candidate');
    console.log('📝 Manatal: Candidate ID:', parsedResponse.id);
    return parsedResponse;
  } catch (parseError) {
    console.error('❌ Manatal: Failed to parse response JSON:', parseError);
    throw new Error(`Failed to parse Manatal response: ${responseText}`);
  }
}

async function createHireflixInvitation(data: ApplicationData, candidateId: string): Promise<string> {
  console.log('🎬 Hireflix: Creating interview invitation...');
  
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  if (!HIREFLIX_API_KEY) {
    throw new Error('HIREFLIX_API_KEY environment variable is not set');
  }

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
    positionId: data.positionId,
    candidateEmail: data.email,
    candidateName: `${data.firstName} ${data.lastName}`
  };

  console.log('📤 Hireflix: Sending invitation...');
  console.log('Variables:', JSON.stringify(variables, null, 2));

  const response = await fetch('https://api.hireflix.com/me', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': HIREFLIX_API_KEY,
    },
    body: JSON.stringify({
      query: inviteMutation,
      variables
    }),
  });

  const responseData = await response.json();
  console.log('📥 Hireflix: Response:', JSON.stringify(responseData, null, 2));

  if (responseData.errors) {
    console.error('❌ Hireflix: GraphQL errors:', responseData.errors);
    
    // Handle specific error cases
    const errorMessages = responseData.errors.map((e: any) => e.message);
    if (responseData.errors.some((e: any) => e.code === 409)) {
      console.log('💡 Hireflix: Candidate already invited to this position');
      // For already invited candidates, we can still return a URL
      // This would need to be handled based on your Hireflix setup
      return 'https://app.hireflix.com/existing-interview';
    }
    
    throw new Error(`Hireflix error: ${errorMessages.join(', ')}`);
  }

  const interview = responseData.data?.Position?.invite;
  if (!interview) {
    throw new Error('No interview data returned from Hireflix');
  }

  console.log('✅ Hireflix: Interview invitation created successfully!');
  console.log('🔗 Hireflix: Interview URL:', interview.url.public);

  return interview.url.public;
}

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Submit Application V2: Received application submission');
    const formData = await request.formData();
    
    console.log('📋 Submit Application V2: Extracting form data...');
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
      university: formData.get('university') as string,
      degree: formData.get('degree') as string,
      graduationYear: formData.get('graduationYear') as string,
      experience: formData.get('experience') as string,
      motivation: formData.get('motivation') as string,
      availability: formData.get('availability') as string,
      gdprConsent: formData.get('gdprConsent') === 'true',
      marketingConsent: formData.get('marketingConsent') === 'true',
    };

    console.log('📝 Submit Application V2: Application data:', JSON.stringify(applicationData, null, 2));

    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'location', 'nationality', 'positionId', 'university', 'degree', 'graduationYear', 'motivation', 'availability'];
    for (const field of requiredFields) {
      if (!applicationData[field as keyof ApplicationData]) {
        console.error(`❌ Submit Application V2: Missing required field: ${field}`);
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    if (!applicationData.rightToWork || !applicationData.gdprConsent) {
      console.error('❌ Submit Application V2: Missing consent requirements');
      return NextResponse.json(
        { success: false, error: 'Right to work and GDPR consent are required' },
        { status: 400 }
      );
    }

    // Process files (CV, etc.)
    const files = formData.getAll('files') as File[];
    console.log(`📎 Submit Application V2: Processing ${files.length} uploaded files`);
    
    // Calculate score
    const { score, tags } = calculateCandidateScore(applicationData);
    console.log(`🎯 Submit Application V2: Calculated score: ${score}/70`);
    console.log(`🏷️ Submit Application V2: Generated tags: ${tags.join(', ')}`);
    
    let candidateId: string;
    let hireflixUrl: string;
    
    try {
      // Step 1: Create candidate in Manatal
      console.log('👤 Submit Application V2: Creating candidate in Manatal...');
      const manatalResponse = await createManatalCandidate(applicationData);
      candidateId = manatalResponse.id;
      console.log('✅ Submit Application V2: Manatal candidate created:', candidateId);
      
      // Step 2: Create Hireflix invitation
      console.log('🎬 Submit Application V2: Creating Hireflix invitation...');
      hireflixUrl = await createHireflixInvitation(applicationData, candidateId);
      console.log('✅ Submit Application V2: Hireflix invitation created');
      
    } catch (error) {
      console.error('❌ Submit Application V2: Integration error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to process application. Please try again.' },
        { status: 500 }
      );
    }

    // Add return URL to Hireflix URL for navigation back
    const returnUrl = encodeURIComponent(`${request.nextUrl.origin}/apply?status=interview-complete&candidateId=${candidateId}`);
    const hireflixUrlWithReturn = `${hireflixUrl}?return_url=${returnUrl}`;

    const responseData = {
      success: true,
      message: 'Application submitted successfully',
      candidateId: candidateId,
      score: score,
      tags: tags,
      hireflixUrl: hireflixUrlWithReturn,
      nextStep: 'video_interview'
    };

    console.log('📤 Submit Application V2: Sending response:', JSON.stringify(responseData, null, 2));
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 Submit Application V2: Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit application. Please try again.' },
      { status: 500 }
    );
  }
}
