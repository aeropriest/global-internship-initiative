'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import styles from './ApplicationModal.module.scss';

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormData {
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

interface Position {
  id: string;
  name: string;
  description: string;
  tags: string[];
  source: string;
}

export default function ApplicationModal({ isOpen, onClose }: ApplicationModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    nationality: '',
    rightToWork: false,
    positionId: '',
    roleInterest: '',
    university: '',
    degree: '',
    graduationYear: '',
    experience: '',
    motivation: '',
    availability: '',
    gdprConsent: false,
    marketingConsent: false
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loadingPositions, setLoadingPositions] = useState(false);
  const [showHireflixIframe, setShowHireflixIframe] = useState(false);
  const [hireflixInterviewUrl, setHireflixInterviewUrl] = useState('');
  const [candidateId, setCandidateId] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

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

  // Fetch available positions when modal opens
  useEffect(() => {
    if (isOpen && positions.length === 0) {
      fetchPositions();
    }
  }, [isOpen]);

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
        const errorData = await response.json();
        console.error('Error details:', errorData.error);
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

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 }, 
        audio: true 
      });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecordedVideo(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      // Start timer
      const timer = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 90) {
            stopRecording();
            return 90;
          }
          return prev + 1;
        });
      }, 1000);

      setTimeout(() => {
        clearInterval(timer);
      }, 90000);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access camera/microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecordingTime(0);
    }
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    try {
      console.log('🚀 Starting new application flow...');
      console.log('📝 Form data being submitted:', JSON.stringify(formData, null, 2));
      
      // Step 1: Create candidate in Manatal first
      console.log('👤 Step 1: Creating candidate in Manatal...');
      
      const submitFormData = new FormData();
      
      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        submitFormData.append(key, value.toString());
        console.log(`📋 Added form field: ${key} = ${value}`);
      });
      
      // Add files
      uploadedFiles.forEach((file, index) => {
        submitFormData.append('files', file);
        console.log(`📎 Added file ${index + 1}: ${file.name} (${file.size} bytes, ${file.type})`);
      });
      
      console.log('🌐 Creating candidate in Manatal...');
      const startTime = Date.now();
      
      const response = await fetch('/api/create-candidate', {
        method: 'POST',
        body: submitFormData,
      });
      
      const endTime = Date.now();
      console.log(`⏱️ Candidate creation completed in ${endTime - startTime}ms`);
      console.log(`📊 Response status: ${response.status} ${response.statusText}`);
      
      const result = await response.json();
      console.log('📥 Candidate creation response:', JSON.stringify(result, null, 2));
      
      if (response.ok && result.success) {
        console.log('✅ Candidate created in Manatal successfully!');
        console.log(`🎯 Candidate score: ${result.score}/70`);
        console.log(`👤 Candidate ID: ${result.candidateId}`);
        
        setCandidateId(result.candidateId);
        
        // Step 2: Get Hireflix interview URL
        console.log('🎬 Step 2: Getting Hireflix interview URL...');
        
        const selectedPosition = positions.find(p => p.id === formData.positionId);
        if (!selectedPosition) {
          throw new Error('Selected position not found');
        }
        
        const hireflixResponse = await fetch('/api/create-hireflix-interview', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            positionId: formData.positionId,
            candidateEmail: formData.email,
            candidateName: `${formData.firstName} ${formData.lastName}`,
            manatalCandidateId: result.candidateId
          }),
        });
        
        const hireflixResult = await hireflixResponse.json();
        console.log('📥 Hireflix response:', JSON.stringify(hireflixResult, null, 2));
        
        if (hireflixResponse.ok && hireflixResult.success) {
          console.log('✅ Hireflix interview created successfully!');
          console.log(`🔗 Interview URL: ${hireflixResult.interviewUrl}`);
          
          // Step 3: Show Hireflix iframe
          setHireflixInterviewUrl(hireflixResult.interviewUrl);
          setShowHireflixIframe(true);
          setStep(4); // Move to iframe step
          
        } else {
          console.error('❌ Hireflix interview creation failed:', hireflixResult.error);
          alert(`Candidate created in Manatal, but interview setup failed: ${hireflixResult.error}`);
        }
        
      } else {
        console.error('❌ Candidate creation failed:', result.error);
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('💥 Submission error:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace',
        name: error instanceof Error ? error.name : 'Unknown'
      });
      alert('Failed to submit application. Please try again.');
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleInterviewComplete = async () => {
    try {
      console.log('✅ Interview completed by candidate');
      console.log('🔄 Finalizing application...');
      
      // Update Manatal with interview completion
      const updateResponse = await fetch('/api/finalize-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateId: candidateId,
          interviewUrl: hireflixInterviewUrl,
          positionId: formData.positionId
        }),
      });
      
      const updateResult = await updateResponse.json();
      console.log('📥 Finalization response:', JSON.stringify(updateResult, null, 2));
      
      if (updateResponse.ok) {
        console.log('✅ Application finalized successfully!');
        alert('Thank you! Your application and video interview have been completed successfully. We will review your application and get back to you soon.');
        onClose();
      } else {
        console.error('❌ Application finalization failed:', updateResult.error);
        alert('Interview completed, but there was an issue finalizing your application. Please contact support.');
      }
      
    } catch (error) {
      console.error('💥 Error finalizing application:', error);
      alert('Interview completed, but there was an issue finalizing your application. Please contact support.');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className={styles.overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className={styles.modal}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.header}>
            <h2 className={styles.title}>Global Internship Application</h2>
            <button className={styles.closeButton} onClick={onClose}>×</button>
          </div>

          <div className={styles.progressBar}>
            <div className={styles.progress} style={{ width: `${(step / 3) * 100}%` }} />
          </div>

          <div className={styles.content}>
            {step === 1 && (
              <motion.div 
                className={styles.step}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
              >
                <h3 className={styles.stepTitle}>Personal Information</h3>
                
                {/* Position Selection */}
                <div className={styles.positionSelection}>
                  <label>Select Position *</label>
                  {loadingPositions ? (
                    <div className={styles.loadingPositions}>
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
                            positionId: position.id, 
                            roleInterest: position.name.toLowerCase().includes('operations') ? 'operations' : 
                                        position.name.toLowerCase().includes('admin') ? 'admin' : 
                                        position.name.toLowerCase().includes('golf') ? 'golf-ops-hospitality' : 
                                        'other'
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
                          {position.description && (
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
                    <label>Email *</label>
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
                    <label>Location *</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="City, Country"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Nationality/Passport *</label>
                    <input
                      type="text"
                      name="nationality"
                      value={formData.nationality}
                      onChange={handleInputChange}
                      placeholder="e.g., British, Australian"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>University *</label>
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
                    <input
                      type="text"
                      name="degree"
                      value={formData.degree}
                      onChange={handleInputChange}
                      required
                    />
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
                      {Array.from({ length: 6 }, (_, i) => 2024 + i).map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Role Interest *</label>
                    <select
                      name="roleInterest"
                      value={formData.roleInterest}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Role</option>
                      <option value="golf-ops-hospitality">Golf Ops & Hospitality</option>
                      <option value="agronomy">Agronomy</option>
                      <option value="fb">F&B</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                className={styles.step}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
              >
                <h3 className={styles.stepTitle}>Experience & Documents</h3>
                
                <div className={styles.formGroup}>
                  <label>Previous Experience</label>
                  <textarea
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    placeholder="Tell us about your relevant experience in hospitality, golf, or customer service..."
                    rows={4}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Why are you interested in this program? *</label>
                  <textarea
                    name="motivation"
                    value={formData.motivation}
                    onChange={handleInputChange}
                    placeholder="Share your motivation and what you hope to gain from this experience..."
                    rows={4}
                    required
                  />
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

                <div className={styles.checkboxGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="rightToWork"
                      checked={formData.rightToWork}
                      onChange={handleInputChange}
                      required
                    />
                    <span>I have the right to work in my target destination country *</span>
                  </label>
                </div>

                <div className={styles.checkboxGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="gdprConsent"
                      checked={formData.gdprConsent}
                      onChange={handleInputChange}
                      required
                    />
                    <span>By submitting this form, you consent to Global Talent Solutions processing your data for recruitment. We may store your CV and video for up to 36 months for current and future roles. You can withdraw consent at any time by contacting sean@globaltalentsolutions.net *</span>
                  </label>
                </div>

                <div className={styles.checkboxGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name="marketingConsent"
                      checked={formData.marketingConsent}
                      onChange={handleInputChange}
                    />
                    <span>I would like to receive marketing communications and featured job opportunities</span>
                  </label>
                </div>

                <div className={styles.formGroup}>
                  <label>Upload Documents</label>
                  <div {...getRootProps()} className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}>
                    <input {...getInputProps()} />
                    <div className={styles.dropzoneContent}>
                      <span className={styles.uploadIcon}>📄</span>
                      <p>Drag & drop your CV, cover letter, or certificates here</p>
                      <p className={styles.dropzoneSubtext}>or click to browse files</p>
                    </div>
                  </div>
                  
                  {uploadedFiles.length > 0 && (
                    <div className={styles.fileList}>
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className={styles.fileItem}>
                          <span>{file.name}</span>
                          <button onClick={() => removeFile(index)}>×</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                className={styles.step}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
              >
                <h3 className={styles.stepTitle}>90-Second Video Introduction</h3>
                <p className={styles.videoInstructions}>
                  Record a brief video introducing yourself and explaining why you're passionate about joining the Global Internship Initiative.
                </p>

                <div className={styles.videoSection}>
                  {!recordedVideo ? (
                    <div className={styles.recordingArea}>
                      <video
                        ref={videoRef}
                        className={styles.videoPreview}
                        autoPlay
                        muted
                        playsInline
                      />
                      
                      <div className={styles.recordingControls}>
                        {!isRecording ? (
                          <button 
                            className={styles.recordButton}
                            onClick={startRecording}
                          >
                            Start Recording
                          </button>
                        ) : (
                          <div className={styles.recordingActive}>
                            <button 
                              className={styles.stopButton}
                              onClick={stopRecording}
                            >
                              Stop Recording
                            </button>
                            <div className={styles.timer}>
                              {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')} / 1:30
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className={styles.recordedVideo}>
                      <video
                        className={styles.videoPreview}
                        controls
                        src={URL.createObjectURL(recordedVideo)}
                      />
                      <button 
                        className={styles.rerecordButton}
                        onClick={() => {
                          setRecordedVideo(null);
                          setRecordingTime(0);
                        }}
                      >
                        Record Again
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                className={styles.step}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
              >
                <h3 className={styles.stepTitle}>Complete Your Video Interview</h3>
                <p className={styles.interviewInstructions}>
                  Please complete your video interview below. The interview will be conducted directly through Hireflix.
                  Once completed, your application will be finalized.
                </p>

                <div className={styles.hireflixContainer}>
                  {showHireflixIframe && hireflixInterviewUrl ? (
                    <div className={styles.iframeWrapper}>
                      <iframe
                        src={hireflixInterviewUrl}
                        className={styles.hireflixIframe}
                        title="Hireflix Video Interview"
                        allow="camera; microphone"
                        onLoad={() => console.log('🎬 Hireflix iframe loaded')}
                      />
                      <div className={styles.iframeControls}>
                        <button 
                          className={styles.completeButton}
                          onClick={handleInterviewComplete}
                        >
                          I've Completed the Interview
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.loadingInterview}>
                      <div className={styles.spinner}></div>
                      <p>Setting up your video interview...</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          <div className={styles.footer}>
            <div className={styles.stepIndicator}>
              Step {step} of {step === 4 ? 4 : 3}
            </div>
            <div className={styles.buttons}>
              {step > 1 && step < 4 && (
                <button className={styles.prevButton} onClick={prevStep}>
                  Previous
                </button>
              )}
              {step < 3 ? (
                <button className={styles.nextButton} onClick={nextStep}>
                  Next
                </button>
              ) : step === 3 ? (
                <button 
                  className={styles.submitButton} 
                  onClick={handleSubmit}
                  disabled={!recordedVideo}
                >
                  Submit Application & Start Interview
                </button>
              ) : null}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
