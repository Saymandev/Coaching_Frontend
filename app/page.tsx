import { LandingPage } from '@/modules/landing/landing-page';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'জাহিদ এডমিশন কেয়ার | Zahid Admission Care',
  description: 'কোচিং নয়, প্রাইভেট প্রোগ্রাম। বিশ্ববিদ্যালয় কিংবা ইঞ্জিনিয়ারিং — শুধু এসএসসি/এইচএসসি সাবজেক্ট সেমিস্টার শিক্ষার্থীদের জন্য সম্পূর্ণ ব্যক্তিগত ভর্তি প্রস্তুতি প্রোগ্রাম।',
};

export default function Home() {
  return <LandingPage />;
}
