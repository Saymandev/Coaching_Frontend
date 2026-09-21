'use client';

import Link from 'next/link';
import { ArrowLeft, GraduationCap } from 'lucide-react';

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 flex flex-col">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-emerald-600/3 rounded-full blur-[200px]" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#030712]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link href="/" className="flex items-center gap-3 group text-white/60 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-white/5 overflow-hidden">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-0.5" />
                </div>
                <span className="text-sm font-black tracking-tight hidden sm:inline">জাহিদ এডমিশন কেয়ার</span>
              </div>
            </Link>
            <Link
              href="/login"
              className="px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest text-white border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-300"
            >
              লগইন
            </Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
        <div className="text-center space-y-4 mb-16">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
            <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-400" />
          </div>
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.3em]">
            Expert Faculty
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter">
            শিক্ষক{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              পরিচিতি
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/40 font-medium max-w-2xl mx-auto leading-relaxed">
            সেরা শিক্ষকদের নির্দেশনায় আপনার ভর্তি প্রস্তুতি হোক শতভাগ নিশ্চিত।
          </p>
        </div>

        {/* Teachers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {[
            {
              name: 'Engr. Zahid Ahmmed',
              designation: 'Director & Lead Instructor',
              bio: 'Founding director with a passion for simplifying complex engineering concepts and preparing students for top universities.',
              specialization: ['Physics', 'Higher Math'],
              educationalBackground: 'B.Sc. in Engineering, BUET',
              experienceYears: 10,
              avatar: 'https://ui-avatars.com/api/?name=Zahid+Ahmmed&background=10b981&color=fff&size=256',
              gradient: 'from-emerald-500 to-teal-500',
              glow: 'bg-emerald-500/20'
            },
            {
              name: 'Dr. Sayman Rabbi',
              designation: 'Senior Biology Instructor',
              bio: 'Specialist in medical admission preparation with proven track record of helping hundreds crack medical entrance.',
              specialization: ['Biology', 'Botany', 'Zoology'],
              educationalBackground: 'MBBS, Dhaka Medical College',
              experienceYears: 7,
              avatar: 'https://ui-avatars.com/api/?name=Sayman+Rabbi&background=0284c7&color=fff&size=256',
              gradient: 'from-blue-500 to-cyan-500',
              glow: 'bg-blue-500/20'
            },
            {
              name: 'Prof. Anisul Islam',
              designation: 'Chemistry Faculty',
              bio: 'Known for making organic chemistry intuitive and easy to memorize with practical, real-world examples.',
              specialization: ['Organic', 'Physical'],
              educationalBackground: 'M.Sc. in Chemistry, DU',
              experienceYears: 12,
              avatar: 'https://ui-avatars.com/api/?name=Anisul+Islam&background=6366f1&color=fff&size=256',
              gradient: 'from-indigo-500 to-purple-500',
              glow: 'bg-indigo-500/20'
            }
          ].map((teacher, index) => (
            <div
              key={index}
              className="group relative rounded-[2rem] bg-[#0a0f1a] border border-white/5 hover:border-white/10 transition-all duration-500 overflow-hidden flex flex-col"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Background Glow */}
              <div className={`absolute -inset-20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-[100px] ${teacher.glow}`} />
              
              {/* Gradient Border Top */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${teacher.gradient} opacity-80 group-hover:opacity-100 transition-opacity`} />
              
              <div className="relative z-10 p-8 sm:p-10 flex-1 flex flex-col">
                {/* Header & Avatar */}
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="relative mb-6">
                    <div className="w-28 h-28 rounded-full overflow-hidden border-[3px] border-[#0a0f1a] shadow-[0_0_0_2px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_0_3px_rgba(16,185,129,0.5)] transition-all duration-500 transform group-hover:scale-105">
                      <img src={teacher.avatar} alt={teacher.name} className="w-full h-full object-cover" />
                    </div>
                    {/* Experience Badge */}
                    <div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r ${teacher.gradient} text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest shadow-xl whitespace-nowrap border border-[#0a0f1a]`}>
                      {teacher.experienceYears}Y+ Exp
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-black text-white group-hover:text-emerald-400 transition-colors tracking-tight">{teacher.name}</h3>
                  <p className="text-sm text-emerald-400/80 font-bold uppercase tracking-widest mt-2">{teacher.designation}</p>
                </div>

                {/* Educational Background */}
                <div className="flex justify-center mb-6">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.02] border border-white/5 shadow-inner">
                    <span className="text-sm">🎓</span>
                    <span className="text-xs font-bold text-white/80">{teacher.educationalBackground}</span>
                  </div>
                </div>

                {/* Bio */}
                <div className="relative mb-8 flex-1">
                  <span className="absolute -top-4 -left-2 text-4xl text-white/5 font-serif">"</span>
                  <p className="text-sm text-white/50 leading-relaxed text-center relative z-10 px-2">
                    {teacher.bio}
                  </p>
                  <span className="absolute -bottom-4 -right-2 text-4xl text-white/5 font-serif rotate-180">"</span>
                </div>

                {/* Specialization Tags */}
                <div className="flex flex-wrap justify-center gap-2 mt-auto pt-6 border-t border-white/5">
                  {teacher.specialization.map((spec, i) => (
                    <span key={i} className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg bg-white/[0.03] text-white/60 border border-white/10 group-hover:border-emerald-500/30 group-hover:text-white transition-colors duration-300">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Shimmer Effect */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/our-courses"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/5 border border-white/10 hover:border-emerald-500/30 hover:bg-white/10 transition-all duration-300"
          >
            <span className="text-sm font-bold uppercase tracking-widest text-white/80">আমাদের কোর্সসমূহ দেখুন</span>
            <span>📚</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
