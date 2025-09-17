'use client';

import HeroSection from '@/components/HeroSection';
import ChallengesSection from '@/components/ChallengesSection';
import ValueSection from '@/components/ValueSection';
import FloatingButton from '@/components/FloatingButton';
import AdminNav from '@/components/AdminNav';

export default function Home() {
  return (
    <main>
      <HeroSection />
      <ChallengesSection />
      <ValueSection />
      <FloatingButton href="/apply" />
      <AdminNav />
    </main>
  );
}
