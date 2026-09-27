'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface ComparisonItem {
  coaching: string;
  private: string;
}

interface ComparisonData {
  items: ComparisonItem[];
}

function AnimatedRow({ item, index, side }: { item: ComparisonItem; index: number; side: 'coaching' | 'private' }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.3 });
  const isCoaching = side === 'coaching';
  
  return (
    <div
      ref={ref}
      className={`flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-500 ${
        isCoaching 
          ? 'bg-red-500/[0.03] border border-red-500/[0.06]' 
          : 'bg-emerald-500/[0.05] border border-emerald-500/[0.08]'
      } ${isVisible ? 'opacity-100 translate-x-0' : `opacity-0 ${isCoaching ? '-translate-x-4' : 'translate-x-4'}`}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <span className={`text-sm sm:text-base mt-0.5 shrink-0 ${isCoaching ? 'text-red-400/60' : 'text-emerald-400'}`}>
        {isCoaching ? '✕' : '✓'}
      </span>
      <span className={`text-xs sm:text-sm font-medium ${isCoaching ? 'text-white/40' : 'text-white/80 font-bold'}`}>
        {isCoaching ? item.coaching : item.private}
      </span>
    </div>
  );
}

export function ComparisonSection({ data }: { data: ComparisonData }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#0a0f1a] overflow-hidden px-4 sm:px-6">
      <div className="absolute inset-0">
        <div className="absolute bottom-0 left-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-red-500/3 rounded-full blur-[100px] sm:blur-[150px]" />
        <div className="absolute top-0 right-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-emerald-500/3 rounded-full blur-[100px] sm:blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            The Difference
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            সাধারণ কোচিং{' '}
            <span className="text-white/20">vs</span>{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              প্রাইভেট প্রোগ্রাম
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
          <div className="rounded-2xl sm:rounded-3xl border border-red-500/10 bg-red-500/[0.02] p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4">
            <div className="text-center mb-4 sm:mb-6">
              <span className="text-xs sm:text-sm font-black text-red-400/60 uppercase tracking-widest">সাধারণ কোচিং</span>
            </div>
            {data.items.map((item, i) => (
              <AnimatedRow key={i} item={item} index={i} side="coaching" />
            ))}
          </div>

          <div className="relative rounded-2xl sm:rounded-3xl border border-emerald-500/20 bg-emerald-500/[0.03] p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4">
            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
            <div className="absolute -inset-px rounded-2xl sm:rounded-3xl opacity-30 bg-gradient-to-br from-emerald-500/20 via-transparent to-emerald-500/10 pointer-events-none" />
            <div className="relative z-10">
              <div className="text-center mb-4 sm:mb-6">
                <span className="text-xs sm:text-sm font-black text-emerald-400 uppercase tracking-widest">জাহিদ এডমিশন কেয়ার</span>
              </div>
              {data.items.map((item, i) => (
                <AnimatedRow key={i} item={item} index={i} side="private" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
