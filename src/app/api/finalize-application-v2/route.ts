import { NextRequest, NextResponse } from 'next/server';

interface FinalizationRequest {
  candidateId: string;
  interviewCompleted: boolean;
  completedAt: string;
}

export async function POST(request: NextRequest) {
  try {
    console.log('✅ Finalize V2 API: Received application finalization request');
    
    const data: FinalizationRequest = await request.json();
    console.log('📝 Finalize V2 API: Request data:', JSON.stringify(data, null, 2));
    
    // Validate required fields
    const requiredFields = ['candidateId', 'interviewCompleted', 'completedAt'];
    for (const field of requiredFields) {
      if (data[field as keyof FinalizationRequest] === undefined) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    console.log('🔄 Finalize V2 API: Updating Manatal candidate with completion status...');
    console.log(`👤 Candidate ID: ${data.candidateId}`);
    console.log(`🎬 Interview Completed: ${data.interviewCompleted}`);
    console.log(`⏰ Completed At: ${data.completedAt}`);
    
    // Update Manatal candidate with interview completion
    try {
      const MANATAL_API_TOKEN = process.env.MANATAL_API_TOKEN;
      if (!MANATAL_API_TOKEN) {
        console.error('❌ Finalize V2 API: MANATAL_API_TOKEN environment variable is not set');
        throw new Error('MANATAL_API_TOKEN environment variable is not set');
      }

      const manatalUpdateData = {
        tags: ['Video-Interview-Complete', 'Hireflix-Interview-Done', 'Application-V2-Complete'],
        custom_fields: {
          interview_completed_at: data.completedAt,
          interview_status: data.interviewCompleted ? 'Completed' : 'Pending',
          application_flow_version: 'V2 - Direct Navigation',
          application_status: 'Interview Completed - Awaiting Review',
          last_updated: new Date().toISOString()
        }
      };
      
      console.log('📤 Finalize V2 API: Updating Manatal candidate...');
      console.log('Update payload:', JSON.stringify(manatalUpdateData, null, 2));
      
      const manatalResponse = await fetch(`https://api.manatal.com/open/v3/candidates/${data.candidateId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${MANATAL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(manatalUpdateData),
      });
      
      const manatalResult = await manatalResponse.text();
      console.log(`📊 Finalize V2 API: Manatal update status: ${manatalResponse.status}`);
      console.log('📥 Finalize V2 API: Manatal response:', manatalResult);
      
      if (manatalResponse.ok) {
        console.log('✅ Finalize V2 API: Manatal candidate updated successfully');
      } else {
        console.error('⚠️ Finalize V2 API: Manatal update failed, but continuing...');
      }
      
    } catch (manatalError) {
      console.error('❌ Finalize V2 API: Manatal update error:', manatalError);
      // Continue even if Manatal update fails
    }
    
    // Send internal notification
    try {
      console.log('📧 Finalize V2 API: Sending internal notification...');
      
      const notification = {
        type: 'application_completed_v2',
        candidateId: data.candidateId,
        interviewCompleted: data.interviewCompleted,
        completedAt: data.completedAt,
        flow: 'V2 - Direct Navigation Flow',
        message: 'Candidate completed application via new streamlined flow',
        nextActions: [
          'Review candidate application in Manatal',
          'Check video interview in Hireflix',
          'Schedule initial screening if qualified',
          'Send follow-up communication to candidate'
        ]
      };
      
      console.log('📨 Finalize V2 API: Internal notification:', JSON.stringify(notification, null, 2));
      console.log('✅ Finalize V2 API: Internal notification logged');
      
      // In production, you would:
      // 1. Send email to recruitment team
      // 2. Create task in project management system
      // 3. Update dashboard metrics
      // 4. Trigger automated workflows
      
    } catch (notificationError) {
      console.error('❌ Finalize V2 API: Notification error:', notificationError);
    }
    
    const responseData = {
      success: true,
      message: 'Application finalized successfully',
      candidateId: data.candidateId,
      status: 'completed',
      flow: 'V2',
      timestamp: new Date().toISOString(),
      nextSteps: [
        'Application review (5-7 business days)',
        'Initial screening for qualified candidates',
        'Final interview for shortlisted candidates',
        'Offer and placement for successful candidates'
      ]
    };
    
    console.log('📤 Finalize V2 API: Sending success response:', JSON.stringify(responseData, null, 2));
    
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('💥 Finalize V2 API: Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to finalize application. Please try again.' },
      { status: 500 }
    );
  }
}
