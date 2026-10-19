'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface FeatureItem {
  icon: string;
  title: string;
  description: string;
  highlight: boolean;
}

const spanClasses = [
  'col-span-1 md:col-span-2 md:row-span-2',
  'col-span-1',
  'col-span-1',
  'col-span-1',
  'col-span-1',
  'col-span-1 md:col-span-2',
];

function FeatureCard({ feature, index }: { feature: FeatureItem; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const span = spanClasses[index] || 'col-span-1';
  const isDirectorClass = feature.highlight;

  return (
    <div
      ref={ref}
      className={`group relative ${span} p-5 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border transition-all duration-500 cursor-default ${
        feature.highlight
          ? 'bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20 hover:border-emerald-500/40'
          : 'bg-white/[0.02] border-white/[0.06] hover:border-white/10 hover:bg-white/[0.04]'
      } ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      {isDirectorClass && (
        <>
          <div className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-br from-emerald-500/10 to-transparent" />
          <div className="absolute -right-8 -bottom-8 md:right-2 md:bottom-2 w-36 h-36 md:w-56 md:h-56 opacity-20 pointer-events-none transition-all duration-700 group-hover:scale-110 group-hover:opacity-35">
            <img src="/logo.png?v=20261019" alt="" className="w-full h-full object-contain" />
          </div>
        </>
      )}
      <div className="relative z-10 h-full flex flex-col">
        {isDirectorClass && (
          <span className="mb-3 inline-flex w-fit items-center rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-emerald-200">
            Direct mentorship
          </span>
        )}
        <span className="text-3xl sm:text-4xl md:text-5xl block mb-3 sm:mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300">
          {feature.icon}
        </span>
        <h3 className={`text-base sm:text-lg md:text-xl font-black mb-2 sm:mb-3 ${feature.highlight ? 'text-emerald-300' : 'text-white/90'}`}>
          {feature.title}
        </h3>
        <p className="text-xs sm:text-sm text-white/40 font-medium leading-relaxed max-w-[80%]">
          {feature.description}
        </p>
        {isDirectorClass && (
          <div className="mt-auto pt-5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-300/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ব্যক্তিগত গাইডলাইন
          </div>
        )}
      </div>
    </div>
  );
}

export function FeaturesSection({ data }: { data: FeatureItem[] }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#030712] overflow-hidden px-4 sm:px-6">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[800px] h-[400px] sm:h-[800px] bg-emerald-500/3 rounded-full blur-[200px] sm:blur-[300px]" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            কেন জাহিদ{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              এডমিশন কেয়ার?
            </span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {data.map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
