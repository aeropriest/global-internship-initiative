'use client';

import { motion } from 'framer-motion';
import styles from './FloatingButton.module.scss';

interface FloatingButtonProps {
  onClick: () => void;
}

export default function FloatingButton({ onClick }: FloatingButtonProps) {
  return (
    <motion.button
      className={styles.floatingButton}
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 20,
        delay: 1.5 
      }}
      whileHover={{ 
        scale: 1.05,
        y: -4
      }}
      whileTap={{ scale: 0.95 }}
    >
      <span className={styles.buttonText}>I'm interested!</span>
      <motion.div 
        className={styles.pulse}
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.7, 0, 0.7]
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </motion.button>
  );
}
