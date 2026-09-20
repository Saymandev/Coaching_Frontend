'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface JourneyItem {
  step: number;
  title: string;
  description: string;
}

function JourneyNode({ item, index, isLast }: { item: JourneyItem; index: number; isLast: boolean }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });

  return (
    <div
      ref={ref}
      className={`relative flex gap-4 sm:gap-6 md:gap-8 transition-all duration-700 ${
        isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6'
      }`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      {/* Timeline line + node */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`relative h-10 w-10 sm:h-12 sm:w-12 rounded-full border-2 flex items-center justify-center z-10 transition-all duration-700 ${
          isVisible 
            ? isLast 
              ? 'border-amber-400 bg-amber-400/10 shadow-lg shadow-amber-400/20'
              : 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-400/20'
            : 'border-white/10 bg-white/5'
        }`}>
          <span className={`text-sm sm:text-base font-black transition-colors duration-700 ${
            isVisible 
              ? isLast ? 'text-amber-400' : 'text-emerald-400' 
              : 'text-white/20'
          }`}>
            {isLast ? '★' : item.step}
          </span>
        </div>
        {!isLast && (
          <div className={`w-0.5 flex-1 min-h-[40px] sm:min-h-[50px] transition-all duration-[1500ms] ${
            isVisible ? 'bg-gradient-to-b from-emerald-400/40 to-emerald-400/10' : 'bg-white/5'
          }`} />
        )}
      </div>

      {/* Content */}
      <div className="pb-8 sm:pb-10 md:pb-12 pt-1">
        <h3 className={`text-base sm:text-lg md:text-xl font-black mb-1 sm:mb-2 ${isLast ? 'text-amber-300' : 'text-white/90'}`}>
          {item.title}
        </h3>
        <p className="text-xs sm:text-sm text-white/40 font-medium leading-relaxed">
          {item.description}
        </p>
      </div>
    </div>
  );
}

export function JourneySection({ data }: { data: JourneyItem[] }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#0a0f1a] overflow-hidden px-4 sm:px-6">
      <div className="absolute top-1/2 right-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-emerald-500/3 rounded-full blur-[150px]" />

      <div className="relative z-10 max-w-3xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            Your Journey
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            তোমার ভর্তি{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">যাত্রা</span>
          </h2>
        </div>

        <div className="ml-2 sm:ml-4 md:ml-8">
          {data.map((item, index) => (
            <JourneyNode key={index} item={item} index={index} isLast={index === data.length - 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
