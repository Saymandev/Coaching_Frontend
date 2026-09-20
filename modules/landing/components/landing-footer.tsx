'use client';

import Link from 'next/link';

interface ContactData {
  offices: any[];
  director: {
    name: string;
    phone: string;
  };
  whatsapp: string;
  mapEmbedUrl: string;
}

export function LandingFooter({ data }: { data: ContactData }) {
  return (
    <footer className="bg-[#030712] border-t border-white/[0.05] pt-16 pb-8 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
        {/* Brand */}
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-black text-white tracking-tight leading-none">
                জাহিদ এডমিশন কেয়ার
              </span>
              <span className="text-[9px] font-bold text-emerald-400/60 uppercase tracking-[0.2em] leading-none mt-0.5">
                Zahid Admission Care
              </span>
            </div>
          </Link>
          <p className="text-sm text-white/40 font-medium max-w-xs leading-relaxed">
            বিশ্ববিদ্যালয় কিংবা ইঞ্জিনিয়ারিং — শুধু এসএসসি/এইচএসসি সাবজেক্ট সেমিস্টার শিক্ষার্থীদের জন্য সম্পূর্ণ ব্যক্তিগত ভর্তি প্রস্তুতি প্রোগ্রাম।
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6">কুইক লিংকস</h4>
          <ul className="space-y-3 text-sm font-medium text-white/40">
            <li><Link href="/" className="hover:text-emerald-400 transition-colors">হোম</Link></li>
            <li><Link href="/login" className="hover:text-emerald-400 transition-colors">লগইন</Link></li>
            <li><Link href="/register" className="hover:text-emerald-400 transition-colors">রেজিস্টার</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm font-black text-white uppercase tracking-widest mb-6">যোগাযোগ</h4>
          <ul className="space-y-3 text-sm font-medium text-white/40">
            <li>
              <a href={`tel:+88${data.director.phone}`} className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                <span>📞</span> {data.director.phone}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${data.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
                <span>💬</span> {data.whatsapp} (WhatsApp)
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-white/20">
        <p>© {new Date().getFullYear()} জাহিদ এডমিশন কেয়ার। All right reserved <a href="https://www.linkedin.com/in/sayman-rabbi-5b8aa11ab/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors font-bold">sayman rabbi</a></p>
        <p>Built for Excellence</p>
      </div>
    </footer>
  );
}
