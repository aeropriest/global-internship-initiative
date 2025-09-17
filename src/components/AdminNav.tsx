'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from './AdminNav.module.scss';

export default function AdminNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Admin Access Button */}
      <button 
        className={styles.adminToggle}
        onClick={() => setIsOpen(!isOpen)}
        title="Admin Panel"
      >
        ⚙️
      </button>

      {/* Admin Panel Overlay */}
      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.header}>
              <h3>Admin Panel</h3>
              <button 
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
              >
                ×
              </button>
            </div>
            
            <div className={styles.content}>
              <div className={styles.section}>
                <h4>Position Management</h4>
                <Link href="/admin/positions" className={styles.link}>
                  📋 Manage Positions
                </Link>
                <p className={styles.description}>
                  Create, edit, and sync positions with Hireflix
                </p>
              </div>

              <div className={styles.section}>
                <h4>Integration Status</h4>
                <div className={styles.statusGrid}>
                  <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Manatal:</span>
                    <span className={`${styles.statusBadge} ${styles.connected}`}>
                      ✅ Connected
                    </span>
                  </div>
                  <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Hireflix:</span>
                    <span className={`${styles.statusBadge} ${styles.connected}`}>
                      ✅ Connected
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h4>Quick Actions</h4>
                <div className={styles.actions}>
                  <button 
                    className={styles.actionButton}
                    onClick={() => window.open('/api/webhooks/hireflix', '_blank')}
                  >
                    🔔 Test Webhook
                  </button>
                  <button 
                    className={styles.actionButton}
                    onClick={() => {
                      const script = document.createElement('script');
                      script.src = '/test-admin-workflow.js';
                      document.head.appendChild(script);
                    }}
                  >
                    🧪 Run Tests
                  </button>
                </div>
              </div>

              <div className={styles.section}>
                <h4>Documentation</h4>
                <div className={styles.docs}>
                  <a href="#" className={styles.docLink}>
                    📖 Setup Guide
                  </a>
                  <a href="#" className={styles.docLink}>
                    🔧 API Reference
                  </a>
                  <a href="#" className={styles.docLink}>
                    🎬 Hireflix Integration
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
