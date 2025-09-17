import { NextRequest, NextResponse } from 'next/server';

interface FinalizationRequest {
  candidateId: string;
  interviewUrl: string;
  positionId: string;
}

export async function POST(request: NextRequest) {
  try {
    console.log('✅ Finalize API: Received application finalization request');
    
    const data: FinalizationRequest = await request.json();
    console.log('📝 Finalize API: Request data:', JSON.stringify(data, null, 2));
    
    // Validate required fields
    const requiredFields = ['candidateId', 'interviewUrl', 'positionId'];
    for (const field of requiredFields) {
      if (!data[field as keyof FinalizationRequest]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    console.log('🔄 Finalize API: Updating Manatal candidate with interview completion...');
    console.log(`👤 Candidate ID: ${data.candidateId}`);
    console.log(`🎬 Interview URL: ${data.interviewUrl}`);
    console.log(`📋 Position ID: ${data.positionId}`);
    
    // Update Manatal candidate with interview completion
    try {
      const manatalUpdateData = {
        tags: ['Video-Interview-Complete', 'Hireflix-Interview-Done'],
        custom_fields: {
          interview_completed_at: new Date().toISOString(),
          interview_url: data.interviewUrl,
          interview_position_id: data.positionId,
          application_status: 'Interview Completed'
        }
      };
      
      console.log('📤 Finalize API: Updating Manatal candidate...');
      console.log('Update payload:', JSON.stringify(manatalUpdateData, null, 2));
      
      const MANATAL_API_TOKEN = process.env.MANATAL_API_TOKEN;
      if (!MANATAL_API_TOKEN) {
        console.error('❌ Finalize API: MANATAL_API_TOKEN environment variable is not set');
        throw new Error('MANATAL_API_TOKEN environment variable is not set');
      }

      const manatalResponse = await fetch(`https://api.manatal.com/open/v3/candidates/${data.candidateId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${MANATAL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(manatalUpdateData),
      });
      
      const manatalResult = await manatalResponse.text();
      console.log(`📊 Finalize API: Manatal update status: ${manatalResponse.status}`);
      console.log('📥 Finalize API: Manatal response:', manatalResult);
      
      if (manatalResponse.ok) {
        console.log('✅ Finalize API: Manatal candidate updated successfully');
      } else {
        console.error('⚠️ Finalize API: Manatal update failed, but continuing...');
      }
      
    } catch (manatalError) {
      console.error('❌ Finalize API: Manatal update error:', manatalError);
      // Continue even if Manatal update fails
    }
    
    // Send internal notification
    try {
      console.log('📧 Finalize API: Sending internal notification...');
      
      const notification = {
        type: 'application_completed',
        candidateId: data.candidateId,
        interviewUrl: data.interviewUrl,
        positionId: data.positionId,
        completedAt: new Date().toISOString(),
        message: 'Candidate has completed their video interview'
      };
      
      console.log('📨 Finalize API: Notification data:', JSON.stringify(notification, null, 2));
      console.log('✅ Finalize API: Internal notification logged (email integration pending)');
      
    } catch (notificationError) {
      console.error('❌ Finalize API: Notification error:', notificationError);
    }
    
    const responseData = {
      success: true,
      message: 'Application finalized successfully',
      candidateId: data.candidateId,
      status: 'completed',
      timestamp: new Date().toISOString()
    };
    
    console.log('📤 Finalize API: Sending success response:', JSON.stringify(responseData, null, 2));
    
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('💥 Finalize API: Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to finalize application. Please try again.' },
      { status: 500 }
    );
  }
}
