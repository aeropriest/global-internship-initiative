'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import styles from './confirmation.module.scss';

interface ApplicationData {
  candidateId: string;
  score: number;
  tags: string[];
  submittedAt: string;
  formData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    location: string;
    nationality: string;
    positionId: string;
    university: string;
    degree: string;
    graduationYear: string;
    availability: string;
  };
}

export default function ConfirmationPage() {
  const searchParams = useSearchParams();
  const [applicationData, setApplicationData] = useState<ApplicationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailSent, setEmailSent] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    const candidateId = searchParams.get('candidateId');
    
    if (candidateId) {
      // Try to get application data from session storage
      const storedData = sessionStorage.getItem('applicationData');
      if (storedData) {
        const data = JSON.parse(storedData);
        setApplicationData(data);
        
        // Send confirmation email
        sendConfirmationEmail(data);
        
        // Finalize the application
        finalizeApplication(candidateId);
      }
    }
    
    setLoading(false);
  }, [searchParams]);

  const sendConfirmationEmail = async (data: ApplicationData) => {
    try {
      setSendingEmail(true);
      console.log('📧 Sending confirmation email...');
      
      const response = await fetch('/api/send-confirmation-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateId: data.candidateId,
          email: data.formData.email,
          firstName: data.formData.firstName,
          lastName: data.formData.lastName,
          score: data.score,
          tags: data.tags,
          applicationData: data.formData
        }),
      });
      
      if (response.ok) {
        console.log('✅ Confirmation email sent successfully');
        setEmailSent(true);
      } else {
        console.error('❌ Failed to send confirmation email');
      }
    } catch (error) {
      console.error('💥 Error sending confirmation email:', error);
    } finally {
      setSendingEmail(false);
    }
  };

  const finalizeApplication = async (candidateId: string) => {
    try {
      console.log('✅ Finalizing application...');
      
      const response = await fetch('/api/finalize-application-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateId: candidateId,
          interviewCompleted: true,
          completedAt: new Date().toISOString()
        }),
      });
      
      if (response.ok) {
        console.log('✅ Application finalized successfully');
      } else {
        console.error('❌ Failed to finalize application');
      }
    } catch (error) {
      console.error('💥 Error finalizing application:', error);
    }
  };

  const shareOnSocial = (platform: string) => {
    const shareText = `I just applied for an amazing internship opportunity with 59 Club Academy! 🏌️ Join me and apply too: ${window.location.origin}`;
    
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}&summary=${encodeURIComponent(shareText)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin)}&quote=${encodeURIComponent(shareText)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText)}`
    };
    
    window.open(urls[platform as keyof typeof urls], '_blank', 'width=600,height=400');
  };

  const copyApplicationLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    alert('Application link copied to clipboard! Share it with your friends.');
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading your application details...</p>
        </div>
      </div>
    );
  }

  if (!applicationData) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Application Not Found</h2>
          <p>We couldn't find your application details. Please contact support if you need assistance.</p>
          <Link href="/" className={styles.homeButton}>
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <motion.div 
        className={styles.content}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Success Header */}
        <div className={styles.header}>
          <motion.div 
            className={styles.successIcon}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            ✅
          </motion.div>
          
          <motion.h1 
            className={styles.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            Application Submitted Successfully!
          </motion.h1>
          
          <motion.p 
            className={styles.subtitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            Thank you, {applicationData.formData.firstName}! Your application and video interview have been completed.
          </motion.p>
        </div>

        {/* Application Summary */}
        <motion.div 
          className={styles.summary}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          <h2>Application Summary</h2>
          
          <div className={styles.summaryGrid}>
            <div className={styles.summaryItem}>
              <strong>Candidate ID:</strong>
              <span>{applicationData.candidateId}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Name:</strong>
              <span>{applicationData.formData.firstName} {applicationData.formData.lastName}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Email:</strong>
              <span>{applicationData.formData.email}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>University:</strong>
              <span>{applicationData.formData.university}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Degree:</strong>
              <span>{applicationData.formData.degree}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Graduation Year:</strong>
              <span>{applicationData.formData.graduationYear}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Availability:</strong>
              <span>{applicationData.formData.availability}</span>
            </div>
            
            <div className={styles.summaryItem}>
              <strong>Candidate Score:</strong>
              <span className={styles.score}>{applicationData.score}/70</span>
            </div>
          </div>

          {applicationData.tags && applicationData.tags.length > 0 && (
            <div className={styles.tags}>
              <h3>Profile Tags:</h3>
              <div className={styles.tagList}>
                {applicationData.tags.map((tag, index) => (
                  <span key={index} className={styles.tag}>
                    {tag.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Email Status */}
        <motion.div 
          className={styles.emailStatus}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
        >
          {sendingEmail ? (
            <div className={styles.emailSending}>
              <div className={styles.spinner}></div>
              <span>Sending confirmation email...</span>
            </div>
          ) : emailSent ? (
            <div className={styles.emailSent}>
              <span>📧 Confirmation email sent to {applicationData.formData.email}</span>
            </div>
          ) : (
            <div className={styles.emailPending}>
              <span>📧 Confirmation email will be sent shortly</span>
            </div>
          )}
        </motion.div>

        {/* Next Steps */}
        <motion.div 
          className={styles.nextSteps}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.3 }}
        >
          <h2>What Happens Next?</h2>
          <div className={styles.stepsList}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <div className={styles.stepContent}>
                <h3>Application Review</h3>
                <p>Our team will review your application and video interview within 5-7 business days.</p>
              </div>
            </div>
            
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <div className={styles.stepContent}>
                <h3>Initial Screening</h3>
                <p>Qualified candidates will be contacted for a brief phone or video screening interview.</p>
              </div>
            </div>
            
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <div className={styles.stepContent}>
                <h3>Final Interview</h3>
                <p>Shortlisted candidates will be invited for a final interview with our team.</p>
              </div>
            </div>
            
            <div className={styles.step}>
              <div className={styles.stepNumber}>4</div>
              <div className={styles.stepContent}>
                <h3>Offer & Placement</h3>
                <p>Successful candidates will receive an offer and begin their internship journey!</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Social Sharing */}
        <motion.div 
          className={styles.sharing}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
        >
          <h2>Share This Opportunity</h2>
          <p>Help your friends discover this amazing internship opportunity!</p>
          
          <div className={styles.shareButtons}>
            <button 
              className={`${styles.shareButton} ${styles.twitter}`}
              onClick={() => shareOnSocial('twitter')}
            >
              🐦 Twitter
            </button>
            
            <button 
              className={`${styles.shareButton} ${styles.linkedin}`}
              onClick={() => shareOnSocial('linkedin')}
            >
              💼 LinkedIn
            </button>
            
            <button 
              className={`${styles.shareButton} ${styles.facebook}`}
              onClick={() => shareOnSocial('facebook')}
            >
              📘 Facebook
            </button>
            
            <button 
              className={`${styles.shareButton} ${styles.whatsapp}`}
              onClick={() => shareOnSocial('whatsapp')}
            >
              💬 WhatsApp
            </button>
            
            <button 
              className={`${styles.shareButton} ${styles.copy}`}
              onClick={copyApplicationLink}
            >
              📋 Copy Link
            </button>
          </div>
        </motion.div>

        {/* Footer Actions */}
        <motion.div 
          className={styles.footer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.7 }}
        >
          <Link href="/" className={styles.homeButton}>
            Return to Home
          </Link>
          
          <p className={styles.contact}>
            Questions? Contact us at <a href="mailto:sean@globaltalentsolutions.net">sean@globaltalentsolutions.net</a>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
