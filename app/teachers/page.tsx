'use client';

import Link from 'next/link';
import { ArrowLeft, Sparkles, BookOpen, GraduationCap, ChevronRight, Link as LinkIcon, User, Star } from 'lucide-react';

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 font-sans overflow-hidden">
      {/* Dynamic Deep Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-emerald-600/5 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-indigo-600/5 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.01)_0%,transparent_100%)] rounded-full blur-[50px]" />
        
        {/* Subtle noise overlay */}
        <div className="absolute inset-0 opacity-[0.015] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#030712]/60 backdrop-blur-3xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-4 group">
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors border border-white/5">
                <ArrowLeft className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 overflow-hidden flex items-center justify-center shadow-2xl">
                  <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
                </div>
                <div className="flex flex-col">
                  <span className="text-base font-black tracking-tight text-white/90">জাহিদ এডমিশন কেয়ার</span>
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Premium Faculty</span>
                </div>
              </div>
            </Link>
            <Link
              href="/our-courses"
              className="group relative px-6 py-2.5 rounded-full overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute inset-0 rounded-full border border-emerald-500/30 group-hover:border-emerald-500/60 transition-colors duration-500" />
              <span className="relative z-10 text-xs font-black uppercase tracking-widest text-emerald-50 flex items-center gap-2">
                কোর্সসমূহ <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <div className="relative z-10 pt-24 pb-8 sm:pt-32 sm:pb-12 text-center px-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md shadow-2xl animate-fade-in-up">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-white/80">World-Class Instructors</span>
        </div>
        <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6 bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent drop-shadow-2xl">
          শিক্ষক পরিচিতি
        </h1>
        <p className="text-lg sm:text-xl text-white/50 font-medium max-w-2xl mx-auto leading-relaxed px-4">
          দেশের সেরা বিশ্ববিদ্যালয়গুলোর মেধাবী শিক্ষার্থীদের প্রত্যক্ষ তত্ত্বাবধানে আপনার ভর্তি প্রস্তুতি হোক ১০০% নিশ্চিত।
        </p>
      </div>

      {/* Ultra Premium Teachers Grid */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-8 lg:gap-12 mt-8 sm:mt-12">
          {[
            {
              name: 'Engr. Zahid Ahmmed',
              designation: 'Director & Lead Instructor',
              bio: 'Founding director with a passion for simplifying complex engineering concepts and preparing students for top universities.',
              specialization: ['Physics', 'Higher Math'],
              educationalBackground: 'B.Sc. in Engineering, BUET',
              experienceYears: 10,
              avatar: 'https://ui-avatars.com/api/?name=Zahid+Ahmmed&background=10b981&color=fff&size=512',
              gradient: 'from-emerald-400 via-emerald-500 to-teal-600',
              glow: 'emerald'
            },
            {
              name: 'Dr. Sayman Rabbi',
              designation: 'Senior Biology Instructor',
              bio: 'Specialist in medical admission preparation with proven track record of helping hundreds crack medical entrance.',
              specialization: ['Biology', 'Botany', 'Zoology'],
              educationalBackground: 'MBBS, Dhaka Medical College',
              experienceYears: 7,
              avatar: 'https://ui-avatars.com/api/?name=Sayman+Rabbi&background=0284c7&color=fff&size=512',
              gradient: 'from-blue-400 via-blue-500 to-indigo-600',
              glow: 'blue'
            },
            {
              name: 'Prof. Anisul Islam',
              designation: 'Chemistry Faculty',
              bio: 'Known for making organic chemistry intuitive and easy to memorize with practical, real-world examples.',
              specialization: ['Organic', 'Physical'],
              educationalBackground: 'M.Sc. in Chemistry, DU',
              experienceYears: 12,
              avatar: 'https://ui-avatars.com/api/?name=Anisul+Islam&background=6366f1&color=fff&size=512',
              gradient: 'from-indigo-400 via-indigo-500 to-purple-600',
              glow: 'indigo'
            }
          ].map((teacher, index) => (
            <div
              key={index}
              className="group relative rounded-[2.5rem] bg-[#080c16] border border-white/[0.08] hover:border-white/20 transition-all duration-700 mt-16 sm:mt-20"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Dynamic Glow Behind Card */}
              <div className={`absolute -inset-1 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 blur-2xl rounded-[3rem] bg-${teacher.glow}-500/20 -z-10`} />

              <div className="relative z-10 p-8 sm:p-10 pt-0 flex flex-col h-full">
                {/* Out-of-bounds Floating Avatar */}
                <div className="flex justify-center -mt-16 sm:-mt-20 mb-8">
                  <div className="relative group/avatar">
                    {/* Avatar Glow */}
                    <div className={`absolute inset-0 bg-gradient-to-tr ${teacher.gradient} blur-xl opacity-40 group-hover/avatar:opacity-80 transition-opacity duration-500 rounded-full`} />
                    
                    {/* Avatar Image container */}
                    <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-[4px] border-[#080c16] bg-[#080c16] shadow-2xl transform group-hover/avatar:scale-105 transition-transform duration-500 z-10">
                      <img src={teacher.avatar} alt={teacher.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-full" />
                    </div>

                    {/* Exp Badge */}
                    <div className={`absolute -right-2 -bottom-2 z-20 bg-gradient-to-r ${teacher.gradient} px-4 py-2 rounded-2xl border-4 border-[#080c16] shadow-2xl transform group-hover/avatar:rotate-3 transition-transform duration-500`}>
                      <span className="text-white text-xs font-black tracking-widest">{teacher.experienceYears}Y+ EXP</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="text-center flex-1 flex flex-col">
                  <h3 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all">
                    {teacher.name}
                  </h3>
                  <p className={`text-sm font-bold uppercase tracking-[0.2em] bg-gradient-to-r ${teacher.gradient} bg-clip-text text-transparent mb-6`}>
                    {teacher.designation}
                  </p>

                  <div className="flex justify-center mb-6">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.02] border border-white/[0.05] shadow-inner backdrop-blur-sm">
                      <GraduationCap className="w-4 h-4 text-white/50" />
                      <span className="text-[11px] font-bold text-white/80 tracking-wide">{teacher.educationalBackground}</span>
                    </div>
                  </div>

                  <p className="text-sm text-white/50 leading-relaxed mb-8 flex-1">
                    {teacher.bio}
                  </p>

                  {/* Specializations & Social */}
                  <div className="pt-6 border-t border-white/5 mt-auto">
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                      {teacher.specialization.map((spec, i) => (
                        <span key={i} className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg bg-white/[0.03] text-white/60 border border-white/10 group-hover:bg-white/[0.08] group-hover:text-white transition-all duration-300">
                          {spec}
                        </span>
                      ))}
                    </div>

                    {/* Social Links */}
                    <div className="flex justify-center gap-4">
                      {[LinkIcon, User, Star].map((Icon, i) => (
                        <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:-translate-y-1">
                          <Icon className="w-4 h-4" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

