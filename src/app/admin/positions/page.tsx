'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styles from './positions.module.scss';

interface Position {
  id: string;
  name: string;
  description?: string;
  location: string;
  department: string;
  employmentType: string;
  experienceLevel: string;
  tags: string[];
  questions: Question[];
  hireflixId?: string;
  manatalJobId?: string;
  status: 'draft' | 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface Question {
  id: string;
  question: string;
  type: 'text' | 'video' | 'multiple_choice';
  required: boolean;
  timeLimit?: number; // in seconds for video questions
  options?: string[]; // for multiple choice
}

export default function AdminPositionsPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

  useEffect(() => {
    fetchPositions();
  }, []);

  const fetchPositions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/positions');
      if (response.ok) {
        const data = await response.json();
        setPositions(data.positions || []);
      } else {
        console.error('Failed to fetch positions');
      }
    } catch (error) {
      console.error('Error fetching positions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePosition = () => {
    setSelectedPosition(null);
    setShowCreateForm(true);
  };

  const handleEditPosition = (position: Position) => {
    setSelectedPosition(position);
    setShowCreateForm(true);
  };

  const handleDeletePosition = async (positionId: string) => {
    if (!confirm('Are you sure you want to delete this position?')) return;

    try {
      const response = await fetch(`/api/admin/positions/${positionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchPositions(); // Refresh the list
      } else {
        alert('Failed to delete position');
      }
    } catch (error) {
      console.error('Error deleting position:', error);
      alert('Error deleting position');
    }
  };

  const handleSyncWithHireflix = async (positionId: string) => {
    try {
      const response = await fetch(`/api/admin/positions/${positionId}/sync-hireflix`, {
        method: 'POST',
      });

      if (response.ok) {
        await fetchPositions(); // Refresh the list
        alert('Position synced with Hireflix successfully!');
      } else {
        const error = await response.json();
        alert(`Failed to sync with Hireflix: ${error.message}`);
      }
    } catch (error) {
      console.error('Error syncing with Hireflix:', error);
      alert('Error syncing with Hireflix');
    }
  };

  if (showCreateForm) {
    return (
      <CreatePositionForm
        position={selectedPosition}
        onClose={() => setShowCreateForm(false)}
        onSave={() => {
          setShowCreateForm(false);
          fetchPositions();
        }}
      />
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Position Management</h1>
        <p>Manage job positions and sync with Hireflix & Manatal</p>
        <button className={styles.createButton} onClick={handleCreatePosition}>
          + Create New Position
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading positions...</p>
        </div>
      ) : (
        <div className={styles.positionsGrid}>
          {positions.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No positions found</h3>
              <p>Create your first position to get started</p>
              <button className={styles.createButton} onClick={handleCreatePosition}>
                Create Position
              </button>
            </div>
          ) : (
            positions.map((position) => (
              <motion.div
                key={position.id}
                className={styles.positionCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={styles.cardHeader}>
                  <h3>{position.name}</h3>
                  <div className={styles.status}>
                    <span className={`${styles.statusBadge} ${styles[position.status]}`}>
                      {position.status}
                    </span>
                  </div>
                </div>

                <div className={styles.cardContent}>
                  <p className={styles.description}>
                    {position.description || 'No description provided'}
                  </p>
                  
                  <div className={styles.details}>
                    <div className={styles.detail}>
                      <strong>Location:</strong> {position.location}
                    </div>
                    <div className={styles.detail}>
                      <strong>Department:</strong> {position.department}
                    </div>
                    <div className={styles.detail}>
                      <strong>Type:</strong> {position.employmentType}
                    </div>
                    <div className={styles.detail}>
                      <strong>Experience:</strong> {position.experienceLevel}
                    </div>
                  </div>

                  {position.tags.length > 0 && (
                    <div className={styles.tags}>
                      {position.tags.map((tag, index) => (
                        <span key={index} className={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className={styles.integrationStatus}>
                    <div className={styles.integration}>
                      <span className={styles.integrationLabel}>Hireflix:</span>
                      <span className={`${styles.integrationStatus} ${position.hireflixId ? styles.connected : styles.disconnected}`}>
                        {position.hireflixId ? '✅ Connected' : '❌ Not Connected'}
                      </span>
                    </div>
                    <div className={styles.integration}>
                      <span className={styles.integrationLabel}>Manatal:</span>
                      <span className={`${styles.integrationStatus} ${position.manatalJobId ? styles.connected : styles.disconnected}`}>
                        {position.manatalJobId ? '✅ Connected' : '❌ Not Connected'}
                      </span>
                    </div>
                  </div>

                  <div className={styles.questions}>
                    <strong>Interview Questions: {position.questions.length}</strong>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <button
                    className={styles.editButton}
                    onClick={() => handleEditPosition(position)}
                  >
                    Edit
                  </button>
                  
                  {!position.hireflixId && (
                    <button
                      className={styles.syncButton}
                      onClick={() => handleSyncWithHireflix(position.id)}
                    >
                      Sync to Hireflix
                    </button>
                  )}
                  
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDeletePosition(position.id)}
                  >
                    Delete
                  </button>
                </div>

                <div className={styles.cardFooter}>
                  <small>Created: {new Date(position.createdAt).toLocaleDateString()}</small>
                  <small>Updated: {new Date(position.updatedAt).toLocaleDateString()}</small>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// Create Position Form Component
function CreatePositionForm({ 
  position, 
  onClose, 
  onSave 
}: { 
  position: Position | null; 
  onClose: () => void; 
  onSave: () => void; 
}) {
  const [formData, setFormData] = useState({
    name: position?.name || '',
    description: position?.description || '',
    location: position?.location || '',
    department: position?.department || 'Hospitality',
    employmentType: position?.employmentType || 'Internship',
    experienceLevel: position?.experienceLevel || 'Entry Level',
    tags: position?.tags.join(', ') || '',
    questions: position?.questions || [
      {
        id: '1',
        question: 'Tell us about yourself and why you\'re interested in this position',
        type: 'video' as const,
        required: true,
        timeLimit: 120
      }
    ]
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        id: position?.id
      };

      const response = await fetch('/api/admin/positions', {
        method: position ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSave();
      } else {
        const error = await response.json();
        alert(`Failed to save position: ${error.message}`);
      }
    } catch (error) {
      console.error('Error saving position:', error);
      alert('Error saving position');
    } finally {
      setSaving(false);
    }
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          id: Date.now().toString(),
          question: '',
          type: 'video' as const,
          required: true,
          timeLimit: 120
        }
      ]
    }));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const removeQuestion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className={styles.formOverlay}>
      <div className={styles.formContainer}>
        <div className={styles.formHeader}>
          <h2>{position ? 'Edit Position' : 'Create New Position'}</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Position Title *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                placeholder="e.g., Golf Operations Intern"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Location *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                required
                placeholder="e.g., Dubai, UAE"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Department *</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                required
              >
                <option value="Hospitality">Hospitality</option>
                <option value="Golf Operations">Golf Operations</option>
                <option value="Food & Beverage">Food & Beverage</option>
                <option value="Agronomy">Agronomy</option>
                <option value="Management">Management</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Employment Type *</label>
              <select
                value={formData.employmentType}
                onChange={(e) => setFormData(prev => ({ ...prev, employmentType: e.target.value }))}
                required
              >
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Experience Level *</label>
              <select
                value={formData.experienceLevel}
                onChange={(e) => setFormData(prev => ({ ...prev, experienceLevel: e.target.value }))}
                required
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Tags</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="e.g., golf, hospitality, customer-service (comma separated)"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              placeholder="Describe the position, responsibilities, and requirements..."
            />
          </div>

          <div className={styles.questionsSection}>
            <div className={styles.questionsHeader}>
              <h3>Interview Questions</h3>
              <button type="button" onClick={addQuestion} className={styles.addQuestionButton}>
                + Add Question
              </button>
            </div>

            {formData.questions.map((question, index) => (
              <div key={question.id} className={styles.questionItem}>
                <div className={styles.questionHeader}>
                  <span>Question {index + 1}</span>
                  {formData.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className={styles.removeQuestionButton}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className={styles.questionFields}>
                  <div className={styles.formGroup}>
                    <label>Question Text *</label>
                    <textarea
                      value={question.question}
                      onChange={(e) => updateQuestion(index, 'question', e.target.value)}
                      required
                      rows={2}
                      placeholder="Enter your interview question..."
                    />
                  </div>

                  <div className={styles.questionOptions}>
                    <div className={styles.formGroup}>
                      <label>Type</label>
                      <select
                        value={question.type}
                        onChange={(e) => updateQuestion(index, 'type', e.target.value)}
                      >
                        <option value="video">Video Response</option>
                        <option value="text">Text Response</option>
                      </select>
                    </div>

                    {question.type === 'video' && (
                      <div className={styles.formGroup}>
                        <label>Time Limit (seconds)</label>
                        <input
                          type="number"
                          value={question.timeLimit || 120}
                          onChange={(e) => updateQuestion(index, 'timeLimit', parseInt(e.target.value))}
                          min="30"
                          max="300"
                        />
                      </div>
                    )}

                    <div className={styles.formGroup}>
                      <label>
                        <input
                          type="checkbox"
                          checked={question.required}
                          onChange={(e) => updateQuestion(index, 'required', e.target.checked)}
                        />
                        Required
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={styles.saveButton}>
              {saving ? 'Saving...' : (position ? 'Update Position' : 'Create Position')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
