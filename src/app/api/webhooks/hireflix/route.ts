import { NextRequest, NextResponse } from 'next/server';

interface HireflixWebhookPayload {
  event: string;
  interview: {
    id: string;
    candidate: {
      name: string;
      email: string;
    };
    position: {
      id: string;
      name: string;
    };
    status: string;
    completed_at: string;
    video_url?: string;
    share_url?: string;
  };
  external_id?: string; // This should contain the Manatal candidate ID
}

// POST - Handle Hireflix webhook notifications
export async function POST(request: NextRequest) {
  const timestamp = new Date().toISOString();
  console.log('\n' + '='.repeat(80));
  console.log(`🔔 WEBHOOK RECEIVED AT ${timestamp}`);
  console.log('='.repeat(80));
  
  try {
    console.log('📡 Request Details:');
    console.log(`   Method: ${request.method}`);
    console.log(`   URL: ${request.url}`);
    console.log(`   Headers:`, Object.fromEntries(request.headers.entries()));
    
    console.log('\n📥 Reading request body...');
    const rawBody = await request.text();
    console.log('📄 Raw Body:', rawBody);
    console.log('📊 Body Length:', rawBody.length, 'characters');
    
    let payload: HireflixWebhookPayload;
    try {
      payload = JSON.parse(rawBody);
      console.log('\n✅ JSON Parse Successful');
      console.log('📋 Parsed Payload:', JSON.stringify(payload, null, 2));
    } catch (parseError) {
      console.error('❌ JSON Parse Failed:', parseError);
      console.log('🔍 Raw body content:', rawBody);
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }
    
    // Verify this is an interview completion event
    if (payload.event !== 'interview.finish') {
      console.log('ℹ️  Webhook: Ignoring non-completion event:', payload.event);
      return NextResponse.json({ success: true, message: 'Event ignored' });
    }
    
    console.log('✅ Webhook: Processing interview completion');
    console.log(`👤 Candidate: ${payload.interview.candidate.name} (${payload.interview.candidate.email})`);
    console.log(`🎬 Interview ID: ${payload.interview.id}`);
    console.log(`📋 Position: ${payload.interview.position.name}`);
    
    // Get shareable link for the completed interview
    const shareableLink = await createShareableLink(payload.interview.id);
    
    // Find candidate by email to get Manatal ID
    let candidateId: string | null = payload.external_id || null;
    if (!candidateId) {
      console.log('🔍 Webhook: No external_id provided, searching by email...');
      candidateId = await findCandidateByEmail(payload.interview.candidate.email);
    }
    
    // Update Manatal candidate with interview results
    if (candidateId) {
      console.log('🔄 Webhook: Updating Manatal candidate:', candidateId);
      await updateManatalCandidateWithInterview(candidateId, {
        interviewId: payload.interview.id,
        shareableLink: shareableLink,
        completedAt: payload.interview.completed_at,
        positionName: payload.interview.position.name
      });
      
      // Send completion email to candidate
      await sendInterviewCompletionEmail({
        candidateId: candidateId,
        email: payload.interview.candidate.email,
        firstName: payload.interview.candidate.name.split(' ')[0],
        lastName: payload.interview.candidate.name.split(' ').slice(1).join(' '),
        interviewId: payload.interview.id,
        shareableLink: shareableLink,
        positionName: payload.interview.position.name
      });
      
    } else {
      console.log('⚠️  Webhook: Cannot find candidate to update');
    }
    
    // Send notification to admin
    await sendAdminNotification(payload, shareableLink);
    
    console.log('✅ Webhook: Interview completion processed successfully');
    
    return NextResponse.json({
      success: true,
      message: 'Interview completion processed',
      interviewId: payload.interview.id,
      shareableLink: shareableLink,
      candidateId: candidateId,
      redirectUrl: candidateId ? `${request.nextUrl.origin}/apply/confirmation?candidateId=${candidateId}&interviewComplete=true` : null
    });
    
  } catch (error) {
    console.error('❌ Webhook: Error processing Hireflix notification:', error);
    console.error('❌ Error Stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { success: false, error: 'Failed to process webhook' },
      { status: 500 }
    );
  } finally {
    console.log('🔚 Webhook processing completed at', new Date().toISOString());
    console.log('='.repeat(80));
  }
}

// GET - Webhook info and health check
export async function GET(request: NextRequest) {
  const timestamp = new Date().toISOString();
  console.log(`📋 Webhook GET request at ${timestamp} from ${request.url}`);
  
  return NextResponse.json({
    webhook: "Hireflix Interview Completion Handler",
    status: "active",
    timestamp: timestamp,
    events: ["interview.finish"],
    description: "Handles completed interview notifications from Hireflix",
    actions: [
      "Creates shareable link for interview",
      "Updates Manatal candidate record", 
      "Sends admin notification",
      "Sends completion email to candidate"
    ],
    setup: {
      url: `${request.nextUrl.origin}/api/webhooks/hireflix`,
      method: "POST",
      events: ["interview.finish"]
    },
    logs: "Detailed logging enabled for debugging"
  });
}

// Find candidate by email in Manatal (simplified version - in production use database)
async function findCandidateByEmail(email: string): Promise<string | null> {
  try {
    console.log('🔍 Webhook: Searching for candidate by email:', email);
    
    // In a real implementation, you would search your database
    // For now, we'll return a mock candidate ID
    // You could also search Manatal API if needed
    
    const mockCandidateId = `candidate_${Date.now()}`;
    console.log('📝 Webhook: Mock candidate ID generated:', mockCandidateId);
    
    return mockCandidateId;
    
  } catch (error) {
    console.error('❌ Webhook: Error finding candidate by email:', error);
    return null;
  }
}

// Send interview completion email to candidate
async function sendInterviewCompletionEmail(data: {
  candidateId: string;
  email: string;
  firstName: string;
  lastName: string;
  interviewId: string;
  shareableLink: string | null;
  positionName: string;
}): Promise<void> {
  try {
    console.log('📧 Webhook: Sending interview completion email to candidate');
    
    // Use the existing email API
    const emailData = {
      candidateId: data.candidateId,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      score: 50, // Default score, would be calculated from application data
      tags: ['Interview-Complete', 'Hireflix-Video-Done'],
      applicationData: {
        university: 'Unknown', // Would be retrieved from database
        degree: 'Unknown',
        graduationYear: '2024',
        interviewId: data.interviewId,
        shareableLink: data.shareableLink,
        positionName: data.positionName
      }
    };
    
    // Call the existing email API
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/send-confirmation-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    });
    
    if (response.ok) {
      console.log('✅ Webhook: Interview completion email sent successfully');
    } else {
      console.error('❌ Webhook: Failed to send interview completion email');
    }
    
  } catch (error) {
    console.error('❌ Webhook: Error sending interview completion email:', error);
  }
}

// Create shareable link for completed interview
async function createShareableLink(interviewId: string): Promise<string | null> {
  const HIREFLIX_API_KEY = process.env.HIREFLIX_API_KEY;
  if (!HIREFLIX_API_KEY) {
    console.log('⚠️  Webhook: No Hireflix API key, cannot create shareable link');
    return null;
  }
  
  try {
    console.log('🔗 Webhook: Creating shareable link for interview:', interviewId);
    
    const mutation = `
      mutation CreateShareableLink($interviewId: String!, $durationInDays: Int!) {
        Interview(id: $interviewId) {
          share(durationInDays: $durationInDays) {
            externalLink {
              url
            }
          }
        }
      }
    `;
    
    const variables = {
      interviewId: interviewId,
      durationInDays: 90 // Link valid for 90 days
    };
    
    const response = await fetch('https://api.hireflix.com/me', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': HIREFLIX_API_KEY,
      },
      body: JSON.stringify({
        query: mutation,
        variables
      }),
    });
    
    const data = await response.json();
    console.log('📥 Webhook: Shareable link response:', JSON.stringify(data, null, 2));
    
    if (data.errors) {
      console.error('❌ Webhook: Failed to create shareable link:', data.errors);
      return null;
    }
    
    const shareableLink = data.data?.Interview?.share?.externalLink?.url;
    if (shareableLink) {
      console.log('✅ Webhook: Shareable link created:', shareableLink);
      return shareableLink;
    } else {
      console.log('⚠️  Webhook: No shareable link returned');
      return null;
    }
    
  } catch (error) {
    console.error('❌ Webhook: Error creating shareable link:', error);
    console.log('🔄 Webhook: Updating Manatal candidate with interview data');
    console.log('📝 Webhook: Updating Manatal candidate:', candidateId);
    console.log('📊 Webhook: Interview data:', JSON.stringify(interviewData, null, 2));
    
    const MANATAL_API_TOKEN = process.env.MANATAL_API_TOKEN;
    if (!MANATAL_API_TOKEN) {
      console.error('❌ Webhook: MANATAL_API_TOKEN not configured');
      return;
    }
    
    // Comprehensive Manatal update with Hireflix video association
    const manatalUpdateData = {
      custom_fields: {
        // Hireflix Integration Fields
        hireflix_interview_id: interviewData.interviewId,
        hireflix_video_url: interviewData.shareableLink,
        hireflix_interview_completed_at: interviewData.completedAt,
        hireflix_position_name: interviewData.positionName,
        
        // Status Tracking
        interview_status: 'completed',
        interview_platform: 'Hireflix',
        last_interview_update: new Date().toISOString(),
        
        // Workflow Status
        application_stage: 'video_interview_complete',
        next_action: 'review_video_interview',
        
        // Integration Metadata
        integration_source: 'webhook_hireflix',
        webhook_processed_at: new Date().toISOString()
      },
      tags: [
        'Video-Interview-Complete',
        'Hireflix-Integration',
        `Interview-${interviewData.positionName.replace(/\s+/g, '-')}`,
        'Ready-For-Review',
        'Webhook-Processed'
      ]
    };
    
    console.log('📤 Webhook: Comprehensive Manatal update payload:');
    console.log(JSON.stringify(manatalUpdateData, null, 2));
    
    // Make actual API call to Manatal
    console.log('🌐 Webhook: Making API call to Manatal...');
    const response = await fetch(`https://api.manatal.com/open/v3/candidates/${candidateId}/`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Token ${MANATAL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(manatalUpdateData),
    });
    
    const responseText = await response.text();
    console.log(`📊 Webhook: Manatal API response status: ${response.status}`);
    
    if (response.ok) {
      console.log('✅ Webhook: Manatal candidate updated successfully');
      console.log('📋 Webhook: Updated fields:');
      console.log('   🎬 Hireflix Interview ID:', interviewData.interviewId);
      console.log('   🔗 Video URL:', interviewData.shareableLink || 'Not available');
      console.log('   📅 Completion Date:', interviewData.completedAt);
      console.log('   📋 Position:', interviewData.positionName);
      console.log('   🏷️  Tags Added:', manatalUpdateData.tags.length, 'tags');
    } else {
      console.error('❌ Webhook: Manatal update failed');
      console.error('📄 Response:', responseText);
    }
    
  } catch (error) {
    console.error('❌ Webhook: Error updating Manatal candidate:', error);
    console.error('📋 Error details:', error instanceof Error ? error.message : 'Unknown error');
  }
}

// Send notification to admin about completed interview
async function sendAdminNotification(
  payload: HireflixWebhookPayload,
  shareableLink: string | null
) {
  try {
    console.log('📧 Webhook: Sending admin notification');
    
    const notification = {
      type: 'interview_completed',
      candidate: {
        name: payload.interview.candidate.name,
        email: payload.interview.candidate.email
      },
      position: payload.interview.position.name,
      interviewId: payload.interview.id,
      completedAt: payload.interview.completed_at,
      shareableLink: shareableLink,
      adminActions: [
        'Review the completed interview',
        'Update candidate status in Manatal',
        'Schedule next interview round if needed',
        'Send feedback to candidate'
      ]
    };
    
    console.log('📨 Webhook: Admin notification:', JSON.stringify(notification, null, 2));
    
    // In a real implementation, you would:
    // 1. Send email to sean@globaltalentsolutions.net
    // 2. Create notification in admin dashboard
    // 3. Update internal tracking systems
    // 4. Trigger any automated workflows
    
    console.log('✅ Webhook: Admin notification sent (simulated)');
    
  } catch (error) {
    console.error('❌ Webhook: Error sending admin notification:', error);
  }
}

