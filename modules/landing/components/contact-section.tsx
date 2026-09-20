'use client';

import { useScrollAnimation } from '../hooks/use-scroll-animation';

interface Office {
  name: string;
  address: string;
  phone: string;
}

interface ContactData {
  offices: Office[];
  director: {
    name: string;
    phone: string;
  };
  whatsapp: string;
  mapEmbedUrl: string;
}

export function ContactSection({ data }: { data: ContactData }) {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();

  return (
    <section className="relative py-16 sm:py-20 md:py-32 bg-[#030712] overflow-hidden px-4 sm:px-6">
      <div className="absolute top-1/2 left-0 w-[200px] sm:w-[400px] h-[200px] sm:h-[400px] bg-emerald-500/3 rounded-full blur-[150px]" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div
          ref={titleRef}
          className={`text-center mb-10 sm:mb-12 md:mb-16 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
        >
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] mb-2 sm:mb-3">
            Get in touch
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter">
            যোগাযোগ{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">করুন</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Info Cards */}
          <div className="space-y-4 sm:space-y-6">
            <h3 className="text-xl sm:text-2xl font-black text-white mb-6">আমাদের অফিসসমূহ</h3>
            
            {data.offices.map((office, i) => {
              const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });
              return (
                <div
                  key={i}
                  ref={ref}
                  className={`group relative p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/[0.06] bg-white/[0.02] hover:border-emerald-500/20 transition-all duration-500 ${
                    isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6'
                  }`}
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative z-10 flex items-start gap-4">
                    <span className="text-2xl sm:text-3xl">📍</span>
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-white/90 mb-1">{office.name}</h4>
                      <p className="text-sm text-white/40 mb-3">{office.address}</p>
                      <a href={`tel:+88${office.phone}`} className="inline-flex items-center gap-2 text-emerald-400 font-bold hover:text-emerald-300 transition-colors">
                        <span>📞</span> {office.phone}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Director Contact */}
            <div className="mt-8 pt-8 border-t border-white/5">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  <span className="text-xl">👨‍🏫</span>
                </div>
                <div>
                  <p className="text-xs text-emerald-400/60 font-black uppercase tracking-widest mb-1">পরিচালক</p>
                  <h4 className="text-lg font-black text-white/90 mb-1">{data.director.name}</h4>
                  <a href={`tel:+88${data.director.phone}`} className="text-sm text-white/50 hover:text-white transition-colors">
                    📞 {data.director.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Map Embed */}
          <div className="h-[300px] sm:h-[400px] lg:h-auto rounded-3xl overflow-hidden border border-white/10 bg-white/5 relative group">
            <div className="absolute inset-0 bg-emerald-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none mix-blend-overlay z-10" />
            <iframe
              src={data.mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) grayscale(20%) contrast(120%)' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
