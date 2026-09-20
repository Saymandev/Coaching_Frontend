'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface CountdownData {
  targetDate: string;
  price: string;
  message: string;
  heading: string;
}

export function CountdownSection({ data }: { data: CountdownData }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetTime = new Date(data.targetDate).getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        clearInterval(interval);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [data.targetDate]);

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#030712] overflow-hidden px-4 sm:px-6 flex justify-center">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-red-500/5 rounded-full blur-[150px] animate-pulse" />
      </div>

      <div 
        ref={ref}
        className={`relative z-10 w-full max-w-4xl rounded-3xl border border-red-500/20 bg-red-500/[0.03] p-8 sm:p-12 md:p-16 text-center transition-all duration-700 ${
          isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-red-500/10 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-8 sm:space-y-10">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
              {data.heading}
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8">
            {[
              { label: 'দিন', value: timeLeft.days },
              { label: 'ঘণ্টা', value: timeLeft.hours },
              { label: 'মিনিট', value: timeLeft.minutes },
              { label: 'সেকেন্ড', value: timeLeft.seconds },
            ].map((unit, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 rounded-xl sm:rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center shadow-inner relative overflow-hidden">
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-white/[0.02]" />
                  <span className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-mono">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-bold text-white/50 mt-2 sm:mt-3 uppercase tracking-widest">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-4 pt-4">
            <p className="text-lg sm:text-xl font-bold text-red-400">
              💰 {data.price}/- টাকায় বুকিং চলছে
            </p>
            <p className="text-sm sm:text-base text-white/50 font-medium">
              {data.message}
            </p>
            <div className="pt-4">
              <Link
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-red-600 text-white font-black text-sm sm:text-base uppercase tracking-widest shadow-2xl shadow-red-600/30 hover:shadow-red-600/50 transition-all duration-300 hover:-translate-y-1"
              >
                🎓 এখনই বুকিং করুন
                <div className="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
