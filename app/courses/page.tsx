'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api-client';
import { Loader2, ArrowLeft, Clock, Users, BookOpen, ChevronRight } from 'lucide-react';

interface Course {
  _id: string;
  name: string;
  description: string;
  subject: string;
  duration: string;
  maxStudents: number;
  fee: number;
  status: string;
  thumbnail?: string;
  createdAt: string;
}

// Subject-based color & icon mapping
const subjectStyles: Record<string, { gradient: string; icon: string; bg: string }> = {
  physics: { gradient: 'from-blue-500 to-cyan-500', icon: '⚛️', bg: 'bg-blue-500/10' },
  chemistry: { gradient: 'from-green-500 to-emerald-500', icon: '🧪', bg: 'bg-green-500/10' },
  math: { gradient: 'from-orange-500 to-amber-500', icon: '📐', bg: 'bg-orange-500/10' },
  biology: { gradient: 'from-pink-500 to-rose-500', icon: '🧬', bg: 'bg-pink-500/10' },
  english: { gradient: 'from-purple-500 to-violet-500', icon: '📖', bg: 'bg-purple-500/10' },
  ict: { gradient: 'from-cyan-500 to-teal-500', icon: '💻', bg: 'bg-cyan-500/10' },
  default: { gradient: 'from-emerald-500 to-emerald-600', icon: '📚', bg: 'bg-emerald-500/10' },
};

function getSubjectStyle(subject: string) {
  const key = subject?.toLowerCase() || 'default';
  return subjectStyles[key] || subjectStyles.default;
}

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const response = await api.get('/course?limit=50');
        const data = response.data?.data || response.data || [];
        setCourses(Array.isArray(data) ? data.filter((c: Course) => c.status === 'active') : []);
      } catch (error) {
        console.error('Failed to fetch courses', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30">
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

      {/* Hero */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8 sm:pb-12">
        <div className="text-center space-y-4">
          <span className="inline-block text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-[0.3em]">
            Our Programs
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter">
            আমাদের{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              কোর্সসমূহ
            </span>
          </h1>
          <p className="text-sm sm:text-base text-white/30 font-medium max-w-2xl mx-auto">
            বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য বিশেষভাবে ডিজাইন করা কোর্স। সীমিত আসন, ব্যক্তিগত মনোযোগ।
          </p>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-32">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-black text-white/60 mb-2">কোনো কোর্স পাওয়া যায়নি</h3>
            <p className="text-sm text-white/30">শীঘ্রই নতুন কোর্স যোগ করা হবে</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {courses.map((course, index) => {
              const style = getSubjectStyle(course.subject);
              return (
                <div
                  key={course._id}
                  className="group relative rounded-2xl sm:rounded-3xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/20 transition-all duration-500 hover:bg-white/[0.05] overflow-hidden"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  {/* Top gradient accent */}
                  <div className={`h-1.5 bg-gradient-to-r ${style.gradient}`} />

                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Subject badge + icon */}
                    <div className="flex items-start justify-between">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${style.bg} text-white/70`}>
                        {course.subject || 'General'}
                      </div>
                      <span className="text-2xl">{style.icon}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg sm:text-xl font-black text-white/90 leading-tight group-hover:text-white transition-colors line-clamp-2">
                      {course.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-white/30 leading-relaxed line-clamp-2">
                      {course.description || 'বিস্তারিত তথ্যের জন্য ভর্তি হন'}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 pt-2">
                      {course.duration && (
                        <div className="flex items-center gap-1.5 text-white/30">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="text-[10px] sm:text-xs font-bold">{course.duration}</span>
                        </div>
                      )}
                      {course.maxStudents && (
                        <div className="flex items-center gap-1.5 text-white/30">
                          <Users className="w-3.5 h-3.5" />
                          <span className="text-[10px] sm:text-xs font-bold">{course.maxStudents} আসন</span>
                        </div>
                      )}
                    </div>

                    {/* Price + CTA */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/5">
                      <div>
                        <span className="text-xl sm:text-2xl font-black text-white">৳{course.fee?.toLocaleString()}</span>
                        <span className="text-[10px] text-white/30 ml-1">/কোর্স</span>
                      </div>
                      <Link
                        href="/register"
                        className={`flex items-center gap-1 px-4 py-2 rounded-full bg-gradient-to-r ${style.gradient} text-white text-xs font-black uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300`}
                      >
                        ভর্তি হন
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
