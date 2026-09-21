'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useCounter } from '../hooks/use-counter';

// University slide data with fallback gradient backgrounds
const universitySlides = [
  { key: 'dhaka', name: 'ঢাকা বিশ্ববিদ্যালয়', shortName: 'ঢাবি', image: '/universities/dhaka.jpg', gradient: 'from-blue-900/80 via-blue-800/60 to-slate-900/90' },
  { key: 'krishi', name: 'কৃষি বিশ্ববিদ্যালয়', shortName: 'কৃষি', image: null, gradient: 'from-green-900/80 via-green-800/60 to-slate-900/90' },
  { key: 'cuet', name: 'চুয়েট', shortName: 'চুয়েট', image: null, gradient: 'from-orange-900/80 via-amber-800/60 to-slate-900/90' },
  { key: 'sust', name: 'সাস্ট', shortName: 'সাস্ট', image: null, gradient: 'from-purple-900/80 via-purple-800/60 to-slate-900/90' },
  { key: 'kuet', name: 'কুয়েট', shortName: 'কুয়েট', image: null, gradient: 'from-yellow-900/80 via-amber-700/60 to-slate-900/90' },
  { key: 'ruet', name: 'রুয়েট', shortName: 'রুয়েট', image: null, gradient: 'from-cyan-900/80 via-teal-800/60 to-slate-900/90' },
  { key: 'buet', name: 'বুয়েট', shortName: 'বুয়েট', image: '/universities/buet.jpg', gradient: 'from-red-900/80 via-red-800/60 to-slate-900/90' },
  { key: 'medical', name: 'মেডিকেল', shortName: 'মেডিকেল', image: null, gradient: 'from-pink-900/80 via-rose-800/60 to-slate-900/90' },
  { key: 'others', name: 'অন্যান্য বিশ্ববিদ্যালয়', shortName: 'অন্যান্য', image: null, gradient: 'from-emerald-900/80 via-emerald-800/60 to-slate-900/90' },
];

function SlideCounter({ end, isActive }: { end: number; isActive: boolean }) {
  const count = useCounter(end, 2000, 0, isActive);
  return (
    <span className="text-7xl sm:text-8xl md:text-9xl lg:text-[12rem] font-black tabular-nums leading-none">
      {count}
    </span>
  );
}

interface HeroData {
  title: string;
  titleHighlight: string;
  subtitle: string;
  description: string;
  badge: string;
  ctaText: string;
  ctaPhone: string;
  counterAdmission: number;
  counterUniversity: number;
  counterExperience: number;
}

interface StatItem {
  name: string;
  shortName: string;
  count: number;
  icon: string;
  color: string;
}

export function HeroSection({ data, statsData }: { data: HeroData; statsData?: StatItem[] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

  // Merge stats data with slide visuals
  const slides = universitySlides.map((slide, i) => ({
    ...slide,
    count: statsData?.[i]?.count || 0,
    icon: statsData?.[i]?.icon || '🎓',
  }));

  const totalSlides = slides.length;

  const goToSlide = useCallback((index: number) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  }, [currentSlide]);

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Auto-play
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide]);

  // Pause on hover
  const handleMouseEnter = () => setIsAutoPlaying(false);
  const handleMouseLeave = () => setIsAutoPlaying(true);

  const activeSlide = slides[currentSlide];

  return (
    <section
      className="relative min-h-screen flex flex-col overflow-hidden bg-[#030712]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.key}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === currentSlide
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-105'
          }`}
        >
          {/* Image or Gradient Background */}
          {slide.image ? (
            <img
              src={slide.image}
              alt={slide.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`} />
          )}
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/60" />
          {/* Gradient overlays for depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/60 via-transparent to-[#030712]/60" />
        </div>
      ))}

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.02] z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Main Content */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-28 sm:pt-32 pb-32 sm:pb-40">
        {/* Section Badge */}
        <div className="mb-6 sm:mb-8">
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.25em] sm:tracking-[0.3em]">
            Admission Scoreboard
          </span>
        </div>

        {/* University Name */}
        <div className="text-center mb-4 sm:mb-6 min-h-[2.5rem] sm:min-h-[3rem]">
          <h2
            key={currentSlide}
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white/80 tracking-tight animate-fadeSlideUp"
          >
            {activeSlide.icon} {activeSlide.name}
          </h2>
        </div>

        {/* Massive Counter */}
        <div className="text-center mb-2 sm:mb-4">
          <div className="relative inline-block">
            <div
              key={`counter-${currentSlide}`}
              className="bg-gradient-to-b from-white via-emerald-200 to-emerald-400 bg-clip-text text-transparent animate-fadeSlideUp drop-shadow-2xl"
            >
              <SlideCounter end={activeSlide.count} isActive={true} />
            </div>
            {/* Glow effect behind the number */}
            <div className="absolute inset-0 blur-[80px] bg-emerald-500/20 -z-10 scale-150" />
          </div>
        </div>

        {/* Label */}
        <p
          key={`label-${currentSlide}`}
          className="text-sm sm:text-base md:text-lg font-bold text-white/40 uppercase tracking-[0.3em] mb-8 sm:mb-12 animate-fadeSlideUp"
          style={{ animationDelay: '100ms' }}
        >
          জন ভর্তি সাফল্য
        </p>

        {/* Branding Title */}
        <div className="text-center space-y-2 sm:space-y-3 mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-[0.95] tracking-tighter">
            {data.title.split(data.titleHighlight)[0]}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
              {data.titleHighlight}
            </span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg font-black text-white/25 italic">
            {data.subtitle}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/register"
            className="group relative w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black text-sm sm:text-base uppercase tracking-widest shadow-2xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-105 text-center"
          >
            🎓 {data.ctaText}
            <div className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <a
            href={`tel:+88${data.ctaPhone}`}
            className="group w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 rounded-full border border-white/10 text-white/70 font-black text-sm sm:text-base uppercase tracking-widest hover:border-emerald-500/30 hover:text-white transition-all duration-300 text-center backdrop-blur-sm"
          >
            📞 কল করুন
          </a>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300 group"
        aria-label="Previous university"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300 group"
        aria-label="Next university"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dot Indicators */}
      <div className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 px-4 py-2 rounded-full bg-black/30 backdrop-blur-xl border border-white/5">
        {slides.map((slide, index) => (
          <button
            key={slide.key}
            onClick={() => goToSlide(index)}
            className={`relative transition-all duration-500 rounded-full ${
              index === currentSlide
                ? 'w-8 sm:w-10 h-2.5 sm:h-3 bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-lg shadow-emerald-500/30'
                : 'w-2.5 sm:w-3 h-2.5 sm:h-3 bg-white/20 hover:bg-white/40'
            }`}
            aria-label={slide.shortName}
          >
            {index === currentSlide && (
              <div className="absolute inset-0 rounded-full bg-emerald-400/50 animate-ping" />
            )}
          </button>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 z-30 bg-white/5">
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-300"
          style={{ width: `${((currentSlide + 1) / totalSlides) * 100}%` }}
        />
      </div>

      {/* Custom animation styles */}
      <style jsx>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeSlideUp {
          animation: fadeSlideUp 0.6s ease-out forwards;
        }
      `}</style>
    </section>
  );
}
