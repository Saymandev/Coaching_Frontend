'use client';

import { useState } from 'react';
import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface FaqItem {
  question: string;
  answer: string;
}

function FaqAccordionItem({ item, index, isOpen, toggle }: { item: FaqItem; index: number; isOpen: boolean; toggle: () => void }) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <button
        onClick={toggle}
        className={`w-full text-left p-4 sm:p-6 rounded-2xl sm:rounded-3xl border transition-all duration-300 ${
          isOpen
            ? 'bg-emerald-500/[0.05] border-emerald-500/20'
            : 'bg-white/[0.02] border-white/[0.06] hover:border-white/10 hover:bg-white/[0.04]'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <span className={`text-xs sm:text-sm font-black shrink-0 mt-0.5 transition-colors ${isOpen ? 'text-emerald-400' : 'text-white/20'}`}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className={`text-sm sm:text-base font-bold transition-colors ${isOpen ? 'text-white' : 'text-white/70'}`}>
              {item.question}
            </h3>
          </div>
          <div className={`shrink-0 h-6 w-6 sm:h-8 sm:w-8 rounded-full border flex items-center justify-center transition-all duration-300 ${
            isOpen ? 'border-emerald-400/30 bg-emerald-400/10 rotate-45' : 'border-white/10'
          }`}>
            <svg className={`w-3 h-3 sm:w-4 sm:h-4 transition-colors ${isOpen ? 'text-emerald-400' : 'text-white/30'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </div>

        <div className={`overflow-hidden transition-all duration-500 ${isOpen ? 'max-h-96 mt-3 sm:mt-4' : 'max-h-0'}`}>
          <p className="text-xs sm:text-sm text-white/40 font-medium leading-relaxed pl-7 sm:pl-10 pr-4">
            {item.answer}
          </p>
        </div>
      </button>
    </div>
  );
}

export function FaqSection({ data }: { data: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#0a0f1a] overflow-hidden px-4 sm:px-6">
      <div className="absolute top-0 right-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-emerald-500/3 rounded-full blur-[150px]" />

      <div className="relative z-10 max-w-3xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            সচরাচর{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">জিজ্ঞাসা</span>
          </h2>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {data.map((item, index) => (
            <FaqAccordionItem
              key={index}
              item={item}
              index={index}
              isOpen={openIndex === index}
              toggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
