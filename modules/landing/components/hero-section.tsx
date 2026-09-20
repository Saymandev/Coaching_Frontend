'use client';

import Link from 'next/link';
import { useScrollAnimation } from '../hooks/use-scroll-animation';
import { useCounter } from '../hooks/use-counter';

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

export function HeroSection({ data }: { data: HeroData }) {
  const titleParts = data.title.split(data.titleHighlight);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#030712] px-4 sm:px-6 pb-24 sm:pb-32">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-64 sm:w-96 h-64 sm:h-96 bg-emerald-500/10 rounded-full blur-[100px] sm:blur-[150px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-32 w-64 sm:w-96 h-64 sm:h-96 bg-emerald-600/8 rounded-full blur-[100px] sm:blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-emerald-500/5 rounded-full blur-[120px] sm:blur-[200px]" />
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6 sm:space-y-8 md:space-y-10 pt-20 sm:pt-24 md:pt-0">
        <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5">
          <div className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.15em] sm:tracking-[0.2em]">
            {data.badge}
          </span>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <h1 className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] tracking-tighter">
            {titleParts[0]}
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
        </div>
      </div>

      <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="text-[8px] sm:text-[9px] font-bold text-white/20 uppercase tracking-[0.3em]">স্ক্রল করুন</span>
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}
