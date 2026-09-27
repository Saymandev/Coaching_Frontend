'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface Testimonial {
  name: string;
  college: string;
  rank: string;
  quote: string;
  avatar?: string;
  videoUrl?: string;
}

function TestimonialCard({ item, index }: { item: Testimonial; index: number }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const rankColors = index === 0 ? 'border-amber-400/30 bg-amber-400/5' : 'border-slate-400/20 bg-slate-400/5';
  const rankText = index === 0 ? 'text-amber-400' : 'text-slate-300';

  return (
    <div
      ref={ref}
      className={`relative p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/[0.02] border border-white/[0.06] hover:border-emerald-500/20 transition-all duration-500 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      {/* Quote watermark */}
      <div className="absolute top-4 right-6 text-6xl sm:text-8xl font-black text-white/[0.03] leading-none select-none">❝</div>

      <div className="relative z-10">
        {item.videoUrl && (
          <div className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
            <video
              src={item.videoUrl}
              poster={item.avatar}
              controls
              preload="metadata"
              className="aspect-video w-full"
            >
              Your browser does not support video playback.
            </video>
          </div>
        )}
        {/* Rank badge */}
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${rankColors} mb-4 sm:mb-6`}>
          <span className={`text-[10px] sm:text-xs font-black uppercase tracking-wider ${rankText}`}>
            {item.rank}
          </span>
        </div>

        {/* Quote */}
        <p className="text-sm sm:text-base text-white/50 font-medium leading-relaxed mb-6 sm:mb-8 italic">
          &ldquo;{item.quote}&rdquo;
        </p>

        {/* Author */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center overflow-hidden">
            {item.avatar ? <img src={item.avatar} alt={item.name} className="h-full w-full object-cover" /> : <span className="text-white font-black text-sm sm:text-base">{item.name.charAt(0)}</span>}
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black text-white/90">{item.name}</h4>
            <p className="text-[10px] sm:text-xs font-medium text-white/30">{item.college}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection({ data }: { data: Testimonial[] }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#030712] overflow-hidden px-4 sm:px-6">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-emerald-500/3 rounded-full blur-[150px] sm:blur-[200px]" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            Student Voices
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            শিক্ষার্থীদের{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">মতামত</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {data.map((item, index) => (
            <TestimonialCard key={index} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
