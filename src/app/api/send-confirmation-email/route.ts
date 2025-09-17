import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

interface EmailRequest {
  candidateId: string;
  email: string;
  firstName: string;
  lastName: string;
  score: number;
  tags: string[];
  applicationData: any;
}

export async function POST(request: NextRequest) {
  try {
    console.log('📧 Email API: Received confirmation email request');
    
    const data: EmailRequest = await request.json();
    console.log('📝 Email API: Request data:', JSON.stringify(data, null, 2));
    
    // Validate required fields
    const requiredFields = ['candidateId', 'email', 'firstName', 'lastName'];
    for (const field of requiredFields) {
      if (!data[field as keyof EmailRequest]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    console.log('📧 Email API: Preparing branded confirmation email...');
    console.log(`👤 Recipient: ${data.firstName} ${data.lastName} (${data.email})`);
    console.log(`🆔 Candidate ID: ${data.candidateId}`);
    console.log(`🎯 Score: ${data.score}/70`);
    
    // Initialize Resend
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (!RESEND_API_KEY) {
      console.error('❌ Email API: RESEND_API_KEY environment variable is not set');
      return NextResponse.json(
        { success: false, error: 'Email service not configured' },
        { status: 500 }
      );
    }

    const resend = new Resend(RESEND_API_KEY);
    
    // Generate email content
    const emailContent = generateConfirmationEmail(data);
    
    console.log('📤 Email API: Sending branded confirmation email via Resend...');
    console.log('📧 Email Details:');
    console.log('  To:', data.email);
    console.log('  Subject:', emailContent.subject);
    console.log('  HTML Length:', emailContent.html.length, 'characters');
    
    let emailId = null;
    
    try {
      // Send email using Resend
      const emailResult = await resend.emails.send({
        from: 'Global Internship Initiative <onboarding@resend.dev>',
        to: data.email,
        subject: emailContent.subject,
        html: emailContent.html,
      });
      
      emailId = emailResult.data?.id;
      console.log('✅ Email API: Confirmation email sent successfully via Resend');
      console.log('📨 Resend Email ID:', emailId);
      console.log('📋 Email Features: Branded HTML, social sharing, application summary');
      
    } catch (emailError) {
      console.error('❌ Email API: Failed to send email via Resend:', emailError);
      return NextResponse.json(
        { success: false, error: 'Failed to send confirmation email' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Confirmation email sent successfully via Resend',
      emailId: emailId,
      provider: 'Resend',
      sentTo: data.email,
      sentAt: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('💥 Email API: Error sending confirmation email:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send confirmation email' },
      { status: 500 }
    );
  }
}

function generateConfirmationEmail(data: EmailRequest) {
  const subject = `Application Confirmed - Welcome to 59 Club Academy, ${data.firstName}! 🏌️`;
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Confirmation - 59 Club Academy</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            background: white;
            margin: 20px;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .logo {
            font-size: 2rem;
            font-weight: 900;
            margin-bottom: 10px;
        }
        .content {
            padding: 30px;
        }
        .success-badge {
            background: #28a745;
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            display: inline-block;
            margin-bottom: 20px;
            font-weight: bold;
        }
        .summary-box {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
        }
        .score {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: bold;
            display: inline-block;
        }
        .tags {
            margin: 15px 0;
        }
        .tag {
            background: #e9ecef;
            color: #495057;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 0.9rem;
            margin: 2px;
            display: inline-block;
        }
        .next-steps {
            background: #e3f2fd;
            border: 1px solid #bbdefb;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .step {
            margin: 10px 0;
            padding-left: 25px;
            position: relative;
        }
        .step::before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #28a745;
            font-weight: bold;
        }
        .social-section {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            margin: 20px 0;
            border-radius: 8px;
        }
        .social-buttons {
            margin: 15px 0;
        }
        .social-btn {
            display: inline-block;
            padding: 10px 20px;
            margin: 5px;
            border-radius: 25px;
            text-decoration: none;
            color: white;
            font-weight: bold;
        }
        .twitter { background: #1da1f2; }
        .linkedin { background: #0077b5; }
        .facebook { background: #1877f2; }
        .whatsapp { background: #25d366; }
        .footer {
            background: #2c3e50;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 0.9rem;
        }
        .footer a {
            color: #74b9ff;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">59 Club Academy</div>
            <h1>Application Confirmed!</h1>
            <p>Your journey to an amazing internship starts here</p>
        </div>
        
        <div class="content">
            <div class="success-badge">✅ Successfully Submitted</div>
            
            <h2>Dear ${data.firstName},</h2>
            
            <p>Congratulations! Your application for the Global Internship Initiative has been successfully submitted and your video interview has been completed.</p>
            
            <div class="summary-box">
                <h3>📋 Application Summary</h3>
                <p><strong>Candidate ID:</strong> ${data.candidateId}</p>
                <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
                <p><strong>Email:</strong> ${data.email}</p>
                <p><strong>University:</strong> ${data.applicationData.university}</p>
                <p><strong>Degree:</strong> ${data.applicationData.degree}</p>
                <p><strong>Graduation Year:</strong> ${data.applicationData.graduationYear}</p>
                <p><strong>Candidate Score:</strong> <span class="score">${data.score}/70</span></p>
                
                ${data.tags && data.tags.length > 0 ? `
                <div class="tags">
                    <strong>Profile Tags:</strong><br>
                    ${data.tags.map(tag => `<span class="tag">${tag.replace(/-/g, ' ')}</span>`).join('')}
                </div>
                ` : ''}
            </div>
            
            <div class="next-steps">
                <h3>🚀 What Happens Next?</h3>
                <div class="step">Our team will review your application within 5-7 business days</div>
                <div class="step">Qualified candidates will be contacted for initial screening</div>
                <div class="step">Shortlisted candidates will have a final interview</div>
                <div class="step">Successful candidates will receive an offer and placement!</div>
            </div>
            
            <div class="social-section">
                <h3>🌟 Share This Opportunity!</h3>
                <p>Help your friends discover this amazing internship opportunity at 59 Club Academy!</p>
                
                <div class="social-buttons">
                    <a href="https://twitter.com/intent/tweet?text=I%20just%20applied%20for%20an%20amazing%20internship%20with%2059%20Club%20Academy!%20🏌️%20Join%20me:%20${encodeURIComponent(process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com')}" class="social-btn twitter">🐦 Twitter</a>
                    <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com')}" class="social-btn linkedin">💼 LinkedIn</a>
                    <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com')}" class="social-btn facebook">📘 Facebook</a>
                    <a href="https://wa.me/?text=Check%20out%20this%20amazing%20internship%20opportunity%20at%2059%20Club%20Academy!%20${encodeURIComponent(process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com')}" class="social-btn whatsapp">💬 WhatsApp</a>
                </div>
                
                <p><strong>Application Link:</strong><br>
                <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com'}">${process.env.NEXT_PUBLIC_BASE_URL || 'https://your-domain.com'}</a></p>
            </div>
            
            <p>We're excited about the possibility of having you join our team! If you have any questions, please don't hesitate to reach out.</p>
            
            <p>Best regards,<br>
            <strong>The 59 Club Academy Team</strong><br>
            Global Talent Solutions</p>
        </div>
        
        <div class="footer">
            <p>© 2024 59 Club Academy - Global Internship Initiative</p>
            <p>Questions? Contact us at <a href="mailto:sean@globaltalentsolutions.net">sean@globaltalentsolutions.net</a></p>
            <p>Powered by Global Talent Solutions</p>
        </div>
    </div>
</body>
</html>
  `;
  
  return { subject, html };
}
