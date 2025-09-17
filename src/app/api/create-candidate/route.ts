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
      candidate_score: score,
      hireflix_position_id: data.positionId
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

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Create Candidate API: Received candidate creation request');
    const formData = await request.formData();
    
    console.log('📋 Create Candidate API: Extracting form data...');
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

    console.log('📝 Create Candidate API: Extracted application data:', JSON.stringify(applicationData, null, 2));

    // Validate required fields
    console.log('✅ Create Candidate API: Validating required fields...');
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'location', 'nationality', 'positionId', 'roleInterest', 'university', 'degree', 'graduationYear', 'motivation', 'availability'];
    for (const field of requiredFields) {
      if (!applicationData[field as keyof ApplicationData]) {
        console.error(`❌ Create Candidate API: Missing required field: ${field}`);
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    if (!applicationData.rightToWork || !applicationData.gdprConsent) {
      console.error('❌ Create Candidate API: Missing consent requirements');
      return NextResponse.json(
        { success: false, error: 'Right to work and GDPR consent are required' },
        { status: 400 }
      );
    }

    // Process files (CV, etc.)
    const files = formData.getAll('files') as File[];
    console.log(`📎 Create Candidate API: Processing ${files.length} uploaded files`);
    files.forEach((file, index) => {
      console.log(`📄 File ${index + 1}: ${file.name} (${file.size} bytes, ${file.type})`);
    });
    
    // Calculate score first
    console.log('🎯 Create Candidate API: Calculating candidate score...');
    const { score, tags } = calculateCandidateScore(applicationData);
    console.log(`📊 Create Candidate API: Calculated score: ${score}/70`);
    console.log(`🏷️ Create Candidate API: Generated tags: ${tags.join(', ')}`);
    
    let manatalResponse = null;
    
    try {
      console.log('📞 Create Candidate API: Creating candidate in Manatal...');
      // Create candidate in Manatal
      manatalResponse = await createManatalCandidate(applicationData);
      console.log('✅ Create Candidate API: Manatal candidate created successfully:', manatalResponse);
    } catch (error) {
      console.error('❌ Create Candidate API: Manatal API error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create candidate in Manatal' },
        { status: 500 }
      );
    }

    const responseData = {
      success: true,
      message: 'Candidate created successfully in Manatal',
      candidateId: manatalResponse?.id || 'pending',
      score: score,
      tags: tags,
      manatalStatus: manatalResponse ? 'success' : 'failed'
    };

    console.log('📤 Create Candidate API: Sending response to client:', JSON.stringify(responseData, null, 2));
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 Create Candidate API: Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create candidate. Please try again.' },
      { status: 500 }
    );
  }
}
