'use client';

import { useState } from 'react';
import HeroSection from '@/components/HeroSection';
import ChallengesSection from '@/components/ChallengesSection';
import ValueSection from '@/components/ValueSection';
import FloatingButton from '@/components/FloatingButton';
import ApplicationModal from '@/components/ApplicationModal';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <main>
      <HeroSection />
      <ChallengesSection />
      <ValueSection />
      <FloatingButton onClick={openModal} />
      <ApplicationModal isOpen={isModalOpen} onClose={closeModal} />
    </main>
  );
}
