'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import ApplicationModal from './ApplicationModal';
import AdminNav from './AdminNav';
import styles from './HeroSection.module.scss';

export default function HeroSection() {
  return (
    <section className={styles.hero}>
      <div className={styles.container}>
        <div className={styles.content}>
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
            Global
            <br />
            Internship
            <br />
            Initiative
          </motion.h1>

          <motion.div 
            className={styles.poweredBy}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <span>Powered by</span>
            <div className={styles.gtsLogo}>
              <span>GLOBAL TALENT</span>
              <span>SOLUTIONS</span>
            </div>
          </motion.div>
        </div>
        
      </div>
    </section>
  );
}
