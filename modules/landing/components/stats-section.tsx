'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';
import { useCounter } from '../hooks/use-counter';

interface StatItem {
  name: string;
  shortName: string;
  count: number;
  icon: string;
  color: string;
}

// Map to ensure tailwind compiler doesn't purge these dynamic classes
const colorMap: Record<string, string> = {
  'from-blue-400 to-blue-600': 'from-blue-400 to-blue-600',
  'from-green-400 to-green-600': 'from-green-400 to-green-600',
  'from-orange-400 to-orange-600': 'from-orange-400 to-orange-600',
  'from-purple-400 to-purple-600': 'from-purple-400 to-purple-600',
  'from-yellow-400 to-yellow-600': 'from-yellow-400 to-yellow-600',
  'from-cyan-400 to-cyan-600': 'from-cyan-400 to-cyan-600',
  'from-red-400 to-red-600': 'from-red-400 to-red-600',
  'from-pink-400 to-pink-600': 'from-pink-400 to-pink-600',
  'from-emerald-400 to-emerald-600': 'from-emerald-400 to-emerald-600',
};

function StatCard({ uni, index, maxCount }: { uni: StatItem; index: number; maxCount: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const count = useCounter(uni.count, 2000, 0, isVisible);
  const barWidth = (uni.count / maxCount) * 100;

  return (
    <div
      ref={ref}
      className={`group relative p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/20 transition-all duration-500 hover:bg-white/[0.05] cursor-default ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <div className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-emerald-500/5 to-transparent" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xl sm:text-2xl">{uni.icon}</span>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-white/90">{uni.shortName}</h3>
              <p className="text-[8px] sm:text-[9px] font-medium text-white/30">{uni.name}</p>
            </div>
          </div>
          <span className="text-xl sm:text-2xl md:text-3xl font-black text-white tabular-nums">
            {count}
            <span className="text-xs sm:text-sm text-emerald-400/60 ml-0.5">জন</span>
          </span>
        </div>
        <div className="h-1.5 sm:h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${colorMap[uni.color] || uni.color} transition-all duration-[2000ms] ease-out`}
            style={{ width: isVisible ? `${barWidth}%` : '0%' }}
          />
        </div>
      </div>
    </div>
  );
}

export function StatsSection({ data }: { data: StatItem[] }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const maxCount = Math.max(...data.map(u => u.count));

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#030712] overflow-hidden px-4 sm:px-6">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-emerald-500/3 rounded-full blur-[150px] sm:blur-[200px]" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            Admission Scoreboard
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            অবাক করা{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">সাফল্য</span>
          </h2>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-white/25 font-medium max-w-lg mx-auto">
            আমাদের শিক্ষার্থীদের বিশ্ববিদ্যালয়ভিত্তিক ভর্তি সাফল্যের চিত্র
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {data.map((uni, index) => (
            <StatCard key={uni.shortName} uni={uni} index={index} maxCount={maxCount} />
          ))}
        </div>
      </div>
    </section>
  );
}
