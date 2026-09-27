import { LandingPage } from '@/modules/landing/landing-page';
import { Metadata } from 'next';

// Landing content is managed from the admin panel and must reflect edits
// immediately instead of waiting for a deployment or cache interval.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'জাহিদ এডমিশন কেয়ার | Zahid Admission Care',
  description: 'কোচিং নয়, প্রাইভেট প্রোগ্রাম। বিশ্ববিদ্যালয় কিংবা ইঞ্জিনিয়ারিং — শুধু এসএসসি/এইচএসসি সাবজেক্ট সেমিস্টার শিক্ষার্থীদের জন্য সম্পূর্ণ ব্যক্তিগত ভর্তি প্রস্তুতি প্রোগ্রাম।',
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
