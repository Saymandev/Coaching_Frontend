'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api-client';
import { LandingNavbar } from './components/landing-navbar';
import { HeroSection } from './components/hero-section';
import { StatsSection } from './components/stats-section';
import { ComparisonSection } from './components/comparison-section';
import { FeaturesSection } from './components/features-section';
import { JourneySection } from './components/journey-section';
import { TestimonialsSection } from './components/testimonials-section';
import { FaqSection } from './components/faq-section';
import { CountdownSection } from './components/countdown-section';
import { ContactSection } from './components/contact-section';
import { FloatingCTA } from './components/floating-cta';
import { LandingFooter } from './components/landing-footer';
import { Loader2 } from 'lucide-react';
import { PromotionModal } from '@/components/providers/promotion-modal';

export function LandingPage({ initialData }: { initialData: any }) {
  const [data, setData] = useState<any>(initialData);

  useEffect(() => {
    // We already have initialData from Server Component, no need to fetch on mount
    // But we keep the state in case we want to update it later on the client
    if (initialData) {
      setData(initialData);
    }
  }, [initialData]);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30">
      <LandingNavbar />
      
      <main>
        {data.hero && <HeroSection data={data.hero} statsData={data.stats} />}
        {data.stats && <StatsSection data={data.stats} />}
        {data.comparison && <ComparisonSection data={data.comparison} />}
        {data.features && <FeaturesSection data={data.features} />}
        {data.journey && <JourneySection data={data.journey} />}
        {data.countdown && <CountdownSection data={data.countdown} />}
        {data.testimonials && <TestimonialsSection data={data.testimonials} />}
        {data.faq && <FaqSection data={data.faq} />}
        {data.contact && <ContactSection data={data.contact} />}
      </main>

      {data.contact && <LandingFooter data={data.contact} />}
      {data.contact?.whatsapp && <FloatingCTA whatsapp={data.contact.whatsapp} />}
      <PromotionModal />
    </div>
  );
}
