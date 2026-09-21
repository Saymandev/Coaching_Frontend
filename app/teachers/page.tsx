'use client';

import Link from 'next/link';
import { ArrowLeft, GraduationCap } from 'lucide-react';

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 flex flex-col">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-600/3 rounded-full blur-[200px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#030712]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link href="/" className="flex items-center gap-3 group text-white/60 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-white/5 overflow-hidden">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-0.5" />
                </div>
                <span className="text-sm font-black tracking-tight hidden sm:inline">জাহিদ এডমিশন কেয়ার</span>
              </div>
            </Link>
            <Link
              href="/login"
              className="px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest text-white border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-300"
            >
              লগইন
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
        <div className="w-24 h-24 sm:w-32 sm:h-32 mb-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
          <GraduationCap className="w-12 h-12 sm:w-16 sm:h-16 text-emerald-400" />
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 tracking-tighter">
          শিক্ষক{' '}
          <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
            পরিচিতি
          </span>
        </h1>
        
        <p className="text-lg sm:text-xl text-white/40 max-w-2xl font-medium leading-relaxed mb-8">
          আমাদের মেধাবী এবং অভিজ্ঞ শিক্ষক মণ্ডলীর প্রোফাইল খুব শীঘ্রই এখানে যুক্ত করা হবে। 
          সেরা শিক্ষকদের নির্দেশনায় আপনার ভর্তি প্রস্তুতি হোক শতভাগ নিশ্চিত।
        </p>

        <Link
          href="/our-courses"
          className="group relative px-8 py-4 rounded-full bg-white/5 border border-white/10 hover:border-emerald-500/30 hover:bg-white/10 transition-all duration-300 overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
            <span>📚</span>
            আমাদের কোর্সসমূহ দেখুন
          </span>
          <div className="absolute inset-0 rounded-full bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Link>
      </div>
    </div>
  );
}
