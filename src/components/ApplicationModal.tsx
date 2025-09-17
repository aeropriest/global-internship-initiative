'use client';

import { useState, useRef } from 'react';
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
  university: string;
  degree: string;
  graduationYear: string;
  department: string;
  experience: string;
  motivation: string;
  availability: string;
}

export default function ApplicationModal({ isOpen, onClose }: ApplicationModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    university: '',
    degree: '',
    graduationYear: '',
    department: '',
    experience: '',
    motivation: '',
    availability: ''
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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
    if (step < 3) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    // Here you would typically send the data to your backend
    console.log('Form Data:', formData);
    console.log('Files:', uploadedFiles);
    console.log('Video:', recordedVideo);
    alert('Application submitted successfully!');
    onClose();
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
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
                    <label>Preferred Department *</label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Department</option>
                      <option value="golf-operations">Golf Operations</option>
                      <option value="hospitality">Hospitality</option>
                      <option value="fb">Food & Beverage</option>
                      <option value="agronomy">Agronomy</option>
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
          </div>

          <div className={styles.footer}>
            <div className={styles.stepIndicator}>
              Step {step} of 3
            </div>
            <div className={styles.buttons}>
              {step > 1 && (
                <button className={styles.prevButton} onClick={prevStep}>
                  Previous
                </button>
              )}
              {step < 3 ? (
                <button className={styles.nextButton} onClick={nextStep}>
                  Next
                </button>
              ) : (
                <button 
                  className={styles.submitButton} 
                  onClick={handleSubmit}
                  disabled={!recordedVideo}
                >
                  Submit Application
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
