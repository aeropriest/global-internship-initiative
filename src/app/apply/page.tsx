'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import styles from './apply.module.scss';

interface FormData {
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

interface Position {
  id: string;
  name: string;
  description: string;
  tags: string[];
  source: string;
}

export default function ApplyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loadingPositions, setLoadingPositions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  
  const [formData, setFormData] = useState<FormData>({
    firstName: 'Ashok',
    lastName: 'Jaiswal',
    email: 'ashok.jaiswal@gmail.com',
    phone: '+91 80502 02190',
    location: 'Dubai, UAE',
    nationality: 'Indian',
    rightToWork: true,
    positionId: '',
    university: 'University of Technology',
    degree: 'Bachelor of Business Management',
    graduationYear: '2024',
    experience: 'Previous experience in hospitality and customer service at premium establishments. Strong background in operations management and team leadership.',
    motivation: 'Passionate about hospitality and golf operations. Seeking international experience to advance my career in club management and operations. Excited to contribute to the success of 59 Club Academy and learn from industry leaders.',
    availability: '6-months',
    gdprConsent: true,
    marketingConsent: true
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    onDrop: (acceptedFiles) => {
      setUploadedFiles(prev => [...prev, ...acceptedFiles]);
    }
  });

  // Fetch positions on component mount
  useEffect(() => {
    fetchPositions();
  }, []);

  // Check if returning from Hireflix
  useEffect(() => {
    const status = searchParams.get('status');
    const candidateId = searchParams.get('candidateId');
    
    if (status === 'interview-complete' && candidateId) {
      // Redirect to confirmation page
      router.push(`/apply/confirmation?candidateId=${candidateId}`);
    }
  }, [searchParams, router]);

  const fetchPositions = async () => {
    try {
      setLoadingPositions(true);
      console.log('📋 Fetching available positions from Hireflix...');
      
      const response = await fetch('/api/hireflix-positions');
      if (response.ok) {
        const data = await response.json();
        setPositions(data.positions || []);
        console.log(`✅ Loaded ${data.positions?.length || 0} positions from Hireflix`);
      } else {
        console.error('Failed to fetch positions from Hireflix');
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
    } finally {
      setLoadingPositions(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.positionId) {
      alert('Please select a position to apply for.');
      return;
    }

    if (!formData.rightToWork || !formData.gdprConsent) {
      alert('Please confirm your right to work and GDPR consent.');
      return;
    }

    try {
      setSubmitting(true);
      console.log('🚀 Starting application submission...');
      
      const submitFormData = new FormData();
      
      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        submitFormData.append(key, value.toString());
      });
      
      // Add files
      uploadedFiles.forEach((file) => {
        submitFormData.append('files', file);
      });
      
      console.log('🌐 Creating candidate and interview...');
      
      const response = await fetch('/api/submit-application-v2', {
        method: 'POST',
        body: submitFormData,
      });
      
      const result = await response.json();
      console.log('📥 API Response:', JSON.stringify(result, null, 2));
      
      if (response.ok && result.success) {
        console.log('✅ Application submitted successfully!');
        console.log(`🎬 Redirecting to Hireflix: ${result.hireflixUrl}`);
        
        // Store application data for return
        sessionStorage.setItem('applicationData', JSON.stringify({
          candidateId: result.candidateId,
          score: result.score,
          tags: result.tags,
          submittedAt: new Date().toISOString(),
          formData: formData
        }));
        
        // Redirect to Hireflix for video interview
        window.location.href = result.hireflixUrl;
        
      } else {
        console.error('❌ Application submission failed:', result.error);
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('💥 Submission error:', error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <motion.div 
          className={styles.logo}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.logoText}>59</span>
          <span className={styles.logoSub}>club</span>
          <span className={styles.logoAcademy}>Academy</span>
        </motion.div>
        
        <motion.h1 
          className={styles.title}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Apply for Global Internship
        </motion.h1>
        
        <motion.p 
          className={styles.subtitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Join our world-class team and gain international experience
        </motion.p>
      </div>

      <motion.div 
        className={styles.formContainer}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          
          {/* TODO: Remove pre-filled test data before production */}
          <div className={styles.testNotice}>
            <p>📝 <strong>Test Mode:</strong> Form is pre-filled for testing. Remove before production.</p>
          </div>
          
          {/* Position Selection */}
          <div className={styles.section}>
            <h2>Select Position</h2>
            {loadingPositions ? (
              <div className={styles.loadingPositions}>
                <div className={styles.spinner}></div>
                <span>Loading available positions...</span>
              </div>
            ) : positions.length === 0 ? (
              <div className={styles.noPositions}>
                <span>No positions available at the moment. Please try again later.</span>
              </div>
            ) : (
              <div className={styles.positionsGrid}>
                {positions.map((position) => (
                  <div
                    key={position.id}
                    className={`${styles.positionCard} ${formData.positionId === position.id ? styles.selected : ''}`}
                    onClick={() => setFormData(prev => ({ 
                      ...prev, 
                      positionId: position.id
                    }))}
                  >
                    <div className={styles.positionHeader}>
                      <h4>{position.name}</h4>
                      <span className={styles.positionType}>Internship</span>
                    </div>
                    <div className={styles.positionDetails}>
                      <p><strong>Source:</strong> Hireflix</p>
                      <p><strong>Type:</strong> Video Interview Position</p>
                      <p><strong>Status:</strong> Available</p>
                    </div>
                    {position.description && position.description !== 'No description available' && (
                      <p className={styles.positionDescription}>{position.description}</p>
                    )}
                    {position.tags.length > 0 && (
                      <div className={styles.positionTags}>
                        {position.tags.map((tag, index) => (
                          <span key={index} className={styles.tag}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Personal Information */}
          <div className={styles.section}>
            <h2>Personal Information</h2>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Current Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  placeholder="City, Country"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Nationality *</label>
                <input
                  type="text"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Education & Experience */}
          <div className={styles.section}>
            <h2>Education & Experience</h2>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>University/Institution *</label>
                <input
                  type="text"
                  name="university"
                  value={formData.university}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Degree *</label>
                <select
                  name="degree"
                  value={formData.degree}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Degree</option>
                  <option value="Bachelor of Arts">Bachelor of Arts</option>
                  <option value="Bachelor of Science">Bachelor of Science</option>
                  <option value="Bachelor of Business">Bachelor of Business</option>
                  <option value="Bachelor of Engineering">Bachelor of Engineering</option>
                  <option value="Master's Degree">Master's Degree</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div className={styles.formGroup}>
                <label>Graduation Year *</label>
                <select
                  name="graduationYear"
                  value={formData.graduationYear}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Year</option>
                  {Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() + 2 - i;
                    return (
                      <option key={year} value={year.toString()}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
              
              <div className={styles.formGroup}>
                <label>Availability *</label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Availability</option>
                  <option value="3-months">3 months</option>
                  <option value="6-months">6 months</option>
                  <option value="12-months">12 months</option>
                </select>
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label>Previous Experience</label>
              <textarea
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                rows={4}
                placeholder="Describe your relevant work experience, internships, or projects..."
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Motivation *</label>
              <textarea
                name="motivation"
                value={formData.motivation}
                onChange={handleInputChange}
                rows={4}
                required
                placeholder="Why are you interested in this internship? What do you hope to achieve?"
              />
            </div>
          </div>

          {/* File Upload */}
          <div className={styles.section}>
            <h2>Documents</h2>
            <div className={styles.fileUpload}>
              <div {...getRootProps()} className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}>
                <input {...getInputProps()} />
                <div className={styles.dropzoneContent}>
                  <span className={styles.uploadIcon}>📄</span>
                  <p>
                    {isDragActive
                      ? 'Drop your files here...'
                      : 'Drag & drop your CV and documents here, or click to select'}
                  </p>
                  <small>Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB each)</small>
                </div>
              </div>
              
              {uploadedFiles.length > 0 && (
                <div className={styles.uploadedFiles}>
                  <h4>Uploaded Files:</h4>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className={styles.fileItem}>
                      <span className={styles.fileName}>{file.name}</span>
                      <span className={styles.fileSize}>({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      <button
                        type="button"
                        className={styles.removeFile}
                        onClick={() => removeFile(index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Consent & Submit */}
          <div className={styles.section}>
            <h2>Consent & Application</h2>
            
            <div className={styles.consentGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="rightToWork"
                  checked={formData.rightToWork}
                  onChange={handleInputChange}
                  required
                />
                <span className={styles.checkmark}></span>
                I confirm that I have the right to work in the location of this internship *
              </label>
            </div>
            
            <div className={styles.consentGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="gdprConsent"
                  checked={formData.gdprConsent}
                  onChange={handleInputChange}
                  required
                />
                <span className={styles.checkmark}></span>
                I consent to the processing of my personal data for recruitment purposes (GDPR) *
              </label>
            </div>
            
            <div className={styles.consentGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="marketingConsent"
                  checked={formData.marketingConsent}
                  onChange={handleInputChange}
                />
                <span className={styles.checkmark}></span>
                I would like to receive updates about future opportunities
              </label>
            </div>

            <div className={styles.submitSection}>
              <p className={styles.nextStepInfo}>
                After submitting this form, you'll be redirected to record your video interview. 
                The interview takes about 5-10 minutes and you can record it at your own pace.
              </p>
              
              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={submitting || !formData.positionId || !formData.rightToWork || !formData.gdprConsent}
              >
                {submitting ? (
                  <>
                    <div className={styles.spinner}></div>
                    Submitting Application...
                  </>
                ) : (
                  'Submit Application & Start Video Interview'
                )}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
