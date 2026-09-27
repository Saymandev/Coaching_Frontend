import { LandingPage } from '@/modules/landing/landing-page';
import { Metadata } from 'next';

// Landing content is managed from the admin panel and must reflect edits
// immediately instead of waiting for a deployment or cache interval.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admission Coaching in Rangpur | Zahid Admission Care',
  description: 'Zahid Admission Care is a university admission coaching program in Rangpur for SSC and HSC students preparing for university and engineering admission.',
  keywords: [
    'admission coaching rangpur',
    'university admission coaching',
    'best admission coaching rangpur',
    'Zahid Admission Care',
  ],
  alternates: {
    canonical: '/',
  },
};

async function getLandingData() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/settings/public-landing`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    const data = json.data || json || null;
    if (data?.contact) {
      data.contact.whatsapp = '8801331960304';
    }
    return data;
  } catch (error) {
    console.error('Failed to fetch landing data:', error);
    return null;
  }
}

export default async function Home() {
  const data = await getLandingData();
  return <LandingPage initialData={data} />;
}
