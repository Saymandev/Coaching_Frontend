'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

          {/* Center Nav Links (hidden on mobile) */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/our-courses"
              className="group relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-1.5">
                <span className="text-sm">📚</span>
                কোর্সসমূহ
              </span>
              <div className="absolute inset-0 bg-white/5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Link>

            <Link
              href="/teacher/dashboard"
              className="group relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-1.5">
                <span className="text-sm">👨‍🏫</span>
                শিক্ষক প্যানেল
              </span>
              <div className="absolute inset-0 bg-white/5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Link>

            {/* Centered Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-sm shadow-[0_0_15px_rgba(16,185,129,0.1)] ml-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">
                ভর্তি চলছে — সীমিত আসন
              </span>
            </div>
          </div>

          {/* Right Side: Login + Mobile Menu */}
          <div className="flex items-center gap-3">
            {/* Login Button */}
            <Link
              href="/login"
              className="relative group px-5 md:px-7 py-2 md:py-2.5 rounded-full text-xs md:text-sm font-black uppercase tracking-widest text-white border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10">লগইন</span>
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/20 to-emerald-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg bg-white/5 border border-white/10"
              aria-label="Menu"
            >
              <span className={`block w-4 h-0.5 bg-white/70 transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-1' : ''}`} />
              <span className={`block w-4 h-0.5 bg-white/70 transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-4 h-0.5 bg-white/70 transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-1' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden transition-all duration-500 ease-in-out overflow-hidden ${
          mobileOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-[#030712]/95 backdrop-blur-2xl border-t border-white/5 px-4 py-4 space-y-2">
          <Link
            href="/our-courses"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/20 hover:bg-white/[0.06] transition-all duration-300"
          >
            <span className="text-lg">📚</span>
            <div>
              <span className="text-sm font-black text-white">কোর্সসমূহ</span>
              <p className="text-[10px] text-white/30 font-medium">সকল কোর্স দেখুন</p>
            </div>
          </Link>
          <Link
            href="/teacher/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/20 hover:bg-white/[0.06] transition-all duration-300"
          >
            <span className="text-lg">👨‍🏫</span>
            <div>
              <span className="text-sm font-black text-white">শিক্ষক প্যানেল</span>
              <p className="text-[10px] text-white/30 font-medium">শিক্ষক লগইন</p>
            </div>
          </Link>
          <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.15em]">
              ভর্তি চলছে — সীমিত আসন
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
