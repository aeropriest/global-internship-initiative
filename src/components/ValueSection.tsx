'use client';

import { motion } from 'framer-motion';
import styles from './ValueSection.module.scss';

export default function ValueSection() {
  const benefits = [
    {
      icon: '🎯',
      title: 'High Season Support',
      description: 'Motivated seasonal staff during peak periods.'
    },
    {
      icon: '💡',
      title: 'Fresh ideas & Perspectives',
      description: 'Staff return with new skills and innovations.'
    },
    {
      icon: '⚡',
      title: 'Recruitment Efficiency',
      description: 'Guarantee seasonal headcount and save HR time and resources.'
    },
    {
      icon: '🎮',
      title: 'Gen-Z Engagement',
      description: 'Your future customer base is also your future workforce.'
    },
    {
      icon: '🚀',
      title: 'Pipeline of Future Employees',
      description: 'Turn seasonal interns into full-time talent.'
    },
    {
      icon: '🌟',
      title: 'Empowering Next-Gen Leaders',
      description: 'Attract and nurture passionate young professionals.'
    },
    {
      icon: '🌍',
      title: 'International Experience',
      description: 'Graduates bring global exposure and cultural diversity.'
    }
  ];

  return (
    <section className={styles.value}>
      <div className={styles.container}>
        <motion.div 
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className={styles.title}>
            Quality Talent,
            <br />
            better service,
            <br />
            higher revenue
          </h2>
          <p className={styles.subtitle}>
            The Initiative supports clubs in recruiting proactive passionate seasonal staff and provides a structured, international pathway for aspiring managers and professionals.
          </p>
          <p className={styles.description}>
            The program combine practical experience with education, certifications, and leadership training to build a global mentorship network that empowers the next generation of leaders.
          </p>
        </motion.div>

        <div className={styles.benefitsGrid}>
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              className={styles.benefit}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <div className={styles.benefitIcon}>
                <span>{benefit.icon}</span>
              </div>
              <h3 className={styles.benefitTitle}>{benefit.title}</h3>
              <p className={styles.benefitDescription}>{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
