'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#030712]/80 backdrop-blur-2xl border-b border-white/5 shadow-2xl shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-white/5 flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/10 transition-shadow overflow-hidden">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm md:text-base font-black text-white tracking-tight leading-none">
                জাহিদ এডমিশন কেয়ার
              </span>
              <span className="text-[8px] md:text-[9px] font-bold text-emerald-400/60 uppercase tracking-[0.2em] leading-none mt-0.5">
                Zahid Admission Care
              </span>
            </div>
          </Link>

          {/* Centered Badge (hidden on mobile to save space) */}
          <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-sm shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">
              ভর্তি চলছে — সীমিত আসন
            </span>
          </div>

          {/* Login Button */}
          <Link
            href="/login"
            className="relative group px-5 md:px-7 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-black uppercase tracking-widest text-white border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-300 overflow-hidden"
          >
            <span className="relative z-10">লগইন</span>
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/20 to-emerald-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
