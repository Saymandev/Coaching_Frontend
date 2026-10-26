'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useScrollAnimation } from '../hooks/use-scroll-animation';
import { useCounter } from '../hooks/use-counter';

// Default fallback gradient if none provided
const defaultGradient = 'from-emerald-900/80 via-emerald-800/60 to-slate-900/90';

function AnimatedCounter({ end, suffix = '', label }: { end: number; suffix?: string; label: string }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });
  const count = useCounter(end, 2500, 0, isVisible);

  return (
    <div ref={ref} className="flex flex-col items-center">
      <div className="relative">
        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tabular-nums">
          {count}
        </span>
        <span className="text-2xl sm:text-3xl md:text-4xl font-black text-emerald-400">{suffix}</span>
      </div>
      <span className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-[0.15em] sm:tracking-[0.25em] mt-1 sm:mt-2 text-center">
        {label}
      </span>
    </div>
  );
}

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
  image?: string | null;
  gradient?: string;
}

export function HeroSection({ data, statsData }: { data: HeroData; statsData?: StatItem[] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Build slides: first = branding hero, rest = university stats
  const universitySlides = (statsData || []).map((stat) => ({
    type: 'university' as const,
    key: stat.shortName,
    name: stat.name,
    shortName: stat.shortName,
    count: stat.count,
    icon: stat.icon,
    image: stat.image || null,
    gradient: stat.gradient || defaultGradient,
  }));

  const totalSlides = 1 + universitySlides.length; // 1 for branding slide

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Auto-play
  useEffect(() => {
    if (!isAutoPlaying || totalSlides <= 1) return;
    const delay = currentSlide === 0 ? 7000 : 5000; // First slide stays longer
    const interval = setInterval(nextSlide, delay);
    return () => clearInterval(interval);
  }, [isAutoPlaying, nextSlide, totalSlides, currentSlide]);

  // Pause on hover
  const handleMouseEnter = () => setIsAutoPlaying(false);
  const handleMouseLeave = () => setIsAutoPlaying(true);

  const isBrandingSlide = currentSlide === 0;
  const activeUniSlide = !isBrandingSlide ? universitySlides[currentSlide - 1] : null;

  return (
    <section
      className="relative min-h-screen flex flex-col overflow-hidden bg-[#030712]"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* ===== BACKGROUND LAYERS ===== */}

      {/* Branding slide background (slide 0) */}
      <div
        className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
          isBrandingSlide ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-32 w-64 sm:w-96 h-64 sm:h-96 bg-emerald-500/10 rounded-full blur-[100px] sm:blur-[150px] animate-pulse" />
          <div className="absolute bottom-1/4 -right-32 w-64 sm:w-96 h-64 sm:h-96 bg-emerald-600/8 rounded-full blur-[100px] sm:blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-emerald-500/5 rounded-full blur-[120px] sm:blur-[200px]" />
        </div>
      </div>

      {/* University slide backgrounds (slides 1+) */}
      {universitySlides.map((slide, index) => (
        <div
          key={slide.key}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            currentSlide === index + 1
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-105'
          }`}
        >
          {slide.image ? (
            <img
              src={slide.image}
              alt={slide.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`} />
          )}
          <div className="absolute inset-0 bg-black/60" />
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

      {/* ===== CONTENT ===== */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-28 sm:pt-32 pb-32 sm:pb-40">

        {/* ---- SLIDE 0: Original Branding Hero ---- */}
        <div
          className={`transition-all duration-700 ease-in-out ${
            isBrandingSlide
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4 pointer-events-none absolute'
          }`}
        >
          <div className="max-w-5xl mx-auto text-center space-y-6 sm:space-y-8 md:space-y-10">
            <div className="space-y-3 sm:space-y-4">
              <h1 className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tighter">
                {data.title.split(data.titleHighlight)[0]}
                <br />
                <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
                  {data.titleHighlight}
                </span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-black text-white/30 italic">
                {data.subtitle.split(',').map((part, i) => (
                  <span key={i}>
                    {i === 0 ? part + ',' : <span className="text-emerald-400/70">{part}</span>}
                  </span>
                ))}
              </p>
            </div>

            <p className="text-xs sm:text-sm md:text-base text-white/25 font-medium max-w-xl sm:max-w-2xl mx-auto leading-relaxed px-2">
              {data.description}
            </p>

            <p className="text-xs sm:text-sm font-semibold text-emerald-200/70">
              University admission coaching in Rangpur for SSC and HSC students
            </p>

            <div className="flex items-center justify-center gap-6 sm:gap-10 md:gap-16 pt-4 sm:pt-6 md:pt-8">
              <AnimatedCounter end={data.counterAdmission} suffix="+" label="ভর্তি সাফল্য" />
              <div className="h-12 sm:h-16 md:h-20 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
              <AnimatedCounter end={data.counterUniversity} suffix="+" label="ভার্সিটি/মেডিকেল" />
              <div className="hidden sm:block h-12 sm:h-16 md:h-20 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
              <div className="hidden sm:flex">
                <AnimatedCounter end={data.counterExperience} suffix="+" label="বছরের অভিজ্ঞতা" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-4 sm:pt-6">
              <Link
                href="/register"
                className="group relative w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black text-sm sm:text-base uppercase tracking-widest shadow-2xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-105 text-center"
              >
                🎓 {data.ctaText}
                <div className="absolute inset-0 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
              <a
                href={`tel:+88${data.ctaPhone}`}
                className="group w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 rounded-full border border-white/10 text-white/70 font-black text-sm sm:text-base uppercase tracking-widest hover:border-emerald-500/30 hover:text-white transition-all duration-300 text-center"
              >
                📞 কল করুন
              </a>
              <Link
                href="/download-app"
                className="group w-full sm:w-auto px-8 sm:px-10 py-3.5 sm:py-4 rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-100 font-black text-sm sm:text-base tracking-wide hover:bg-emerald-400/20 transition-all duration-300 text-center"
              >
                📱 Student App ডাউনলোড
              </Link>
            </div>
          </div>
        </div>

        {/* ---- SLIDES 1+: University Stats ---- */}
        {!isBrandingSlide && activeUniSlide && (
          <div className="text-center animate-fadeSlideUp">

            {/* University Name */}
            <div className="mb-4 sm:mb-6 min-h-[2.5rem] sm:min-h-[3rem]">
              <h2
                key={currentSlide}
                className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white/80 tracking-tight animate-fadeSlideUp"
              >
                {activeUniSlide.icon} {activeUniSlide.name}
              </h2>
            </div>

            {/* Massive Counter */}
            <div className="mb-2 sm:mb-4">
              <div className="relative inline-block">
                <div
                  key={`counter-${currentSlide}`}
                  className="bg-gradient-to-b from-white via-emerald-200 to-emerald-400 bg-clip-text text-transparent animate-fadeSlideUp drop-shadow-2xl"
                >
                  <SlideCounter end={activeUniSlide.count} isActive={true} />
                </div>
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

            {/* Compact Branding */}
            <div className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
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
        )}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300 group"
        aria-label="Previous slide"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300 group"
        aria-label="Next slide"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dot Indicators */}
      <div className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 px-4 py-2 rounded-full bg-black/30 backdrop-blur-xl border border-white/5">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`relative transition-all duration-500 rounded-full ${
              index === currentSlide
                ? 'w-8 sm:w-10 h-2.5 sm:h-3 bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-lg shadow-emerald-500/30'
                : 'w-2.5 sm:w-3 h-2.5 sm:h-3 bg-white/20 hover:bg-white/40'
            }`}
            aria-label={index === 0 ? 'Home' : universitySlides[index - 1]?.shortName}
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

      {/* Scroll indicator on first slide */}
      {isBrandingSlide && (
        <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-[8px] sm:text-[9px] font-bold text-white/20 uppercase tracking-[0.3em]">স্ক্রল করুন</span>
          <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      )}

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
