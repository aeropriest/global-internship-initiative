import { NextRequest, NextResponse } from 'next/server';

interface InterviewRequest {
  positionId: string;
  candidateEmail: string;
  candidateName: string;
  manatalCandidateId: string;
}

export async function POST(request: NextRequest) {
  try {
    console.log('🎬 Hireflix Interview API: Received interview creation request');
    
    const data: InterviewRequest = await request.json();
    console.log('📝 Hireflix Interview API: Request data:', JSON.stringify(data, null, 2));
    
    const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
    if (!HIREFLIX_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Hireflix API key not configured' },
        { status: 500 }
      );
    }
    
    // Validate required fields
    const requiredFields = ['positionId', 'candidateEmail', 'candidateName', 'manatalCandidateId'];
    for (const field of requiredFields) {
      if (!data[field as keyof InterviewRequest]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    console.log('🌐 Hireflix Interview API: Creating interview invitation...');
    console.log(`👤 Candidate: ${data.candidateName} (${data.candidateEmail})`);
    console.log(`📋 Position ID: ${data.positionId}`);
    console.log(`🆔 Manatal Candidate ID: ${data.manatalCandidateId}`);
    
    // Create interview invitation in Hireflix with external_id for webhook tracking
    const inviteMutation = `
      mutation InviteCandidate($positionId: String!, $candidateEmail: String!, $candidateName: String!, $externalId: String) {
        Position(id: $positionId) {
          invite(candidate: { 
            email: $candidateEmail, 
            name: $candidateName,
            externalId: $externalId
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
      candidateEmail: data.candidateEmail,
      candidateName: data.candidateName,
      externalId: data.manatalCandidateId // This will be passed to webhook
    };
    
    console.log('📤 Hireflix Interview API: Sending GraphQL mutation...');
    console.log('Variables:', JSON.stringify(variables, null, 2));
    
    const startTime = Date.now();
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
    
    const endTime = Date.now();
    console.log(`⏱️ Hireflix Interview API: Request completed in ${endTime - startTime}ms`);
    
    const responseData = await response.json();
    console.log('📥 Hireflix Interview API: Response:', JSON.stringify(responseData, null, 2));
    
    if (responseData.errors) {
      console.error('❌ Hireflix Interview API: GraphQL errors:', responseData.errors);
      
      // Handle specific error cases
      const errorMessages = responseData.errors.map((e: any) => e.message);
      if (responseData.errors.some((e: any) => e.code === 409)) {
        console.log('💡 Hireflix Interview API: Candidate already invited to this position');
        return NextResponse.json({
          success: true,
          interviewUrl: 'https://app.hireflix.com/existing-interview',
          interviewId: `existing_${data.positionId}_${Date.now()}`,
          status: 'already_invited',
          message: 'Candidate was already invited to this position'
        });
      }
      
      return NextResponse.json(
        { success: false, error: `Hireflix error: ${errorMessages.join(', ')}` },
        { status: 500 }
      );
    }
    
    const interview = responseData.data?.Position?.invite;
    if (!interview) {
      console.error('❌ Hireflix Interview API: No interview data returned');
      return NextResponse.json(
        { success: false, error: 'No interview data returned from Hireflix' },
        { status: 500 }
      );
    }
    
    console.log('✅ Hireflix Interview API: Interview created successfully!');
    console.log('🆔 Interview ID:', interview.id);
    console.log('🔗 Interview URL:', interview.url.public);
    
    const responsePayload = {
      success: true,
      interviewId: interview.id,
      interviewUrl: interview.url.public,
      status: 'invited',
      message: 'Interview invitation created successfully',
      manatalCandidateId: data.manatalCandidateId
    };
    
    console.log('📤 Hireflix Interview API: Sending response:', JSON.stringify(responsePayload, null, 2));
    
    return NextResponse.json(responsePayload);
    
  } catch (error) {
    console.error('💥 Hireflix Interview API: Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create interview. Please try again.' },
      { status: 500 }
    );
  }
}
