'use client';

import { motion } from 'framer-motion';
import styles from './ChallengesSection.module.scss';

export default function ChallengesSection() {
  return (
    <section className={styles.challenges}>
      <div className={styles.container}>
        <motion.div 
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className={styles.title}>
            The Club & Hospitality Industry faces two pressing challenges...
          </h2>
        </motion.div>

        <div className={styles.challengesGrid}>
          <motion.div 
            className={styles.challenge}
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className={styles.challengeIcon}>
              <div className={styles.iconCircle}>1</div>
            </div>
            <h3 className={styles.challengeTitle}>Finding passionate seasonal staff</h3>
            <p className={styles.challengeText}>
              Each year, clubs struggle to source motivated and capable team members to support peak season operations. Poor recruitment leads to poor customer service.
            </p>
          </motion.div>

          <motion.div 
            className={styles.challenge}
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <div className={styles.challengeIcon}>
              <div className={styles.iconCircle}>2</div>
            </div>
            <h3 className={styles.challengeTitle}>Creating pathways for future leaders</h3>
            <p className={styles.challengeText}>
              Aspiring managers and professionals often lack structured opportunities for international experience, leadership development, and mentorship.
            </p>
          </motion.div>
        </div>

        <motion.div 
          className={styles.solution}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
        >
          <div className={styles.solutionIcon}>
            <div className={styles.iconCircle}>✓</div>
          </div>
          <p className={styles.solutionText}>
            The Global Internship Initiative has been introduced to solve both problems at once – by connecting motivated graduates with leading clubs worldwide, and giving clubs a reliable talent pipeline.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
