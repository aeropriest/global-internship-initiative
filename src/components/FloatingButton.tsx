'use client';

import { motion } from 'framer-motion';
import styles from './FloatingButton.module.scss';

interface FloatingButtonProps {
  href?: string;
  onClick?: () => void;
}

export default function FloatingButton({ href, onClick }: FloatingButtonProps) {
  const buttonContent = (
    <motion.div
      className={styles.floatingButton}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ 
        duration: 0.6, 
        delay: 1.5,
        type: "spring",
        stiffness: 200,
        damping: 15
      }}
      whileHover={{ 
        scale: 1.1,
        boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)"
      }}
      whileTap={{ scale: 0.95 }}
    >
      Apply Now
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} className={styles.floatingButtonLink}>
        {buttonContent}
      </a>
    );
  }

  return (
    <button onClick={onClick} className={styles.floatingButtonWrapper}>
      {buttonContent}
    </button>
  );
}
