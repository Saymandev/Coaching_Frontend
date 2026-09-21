'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api-client';
import { Loader2, ArrowLeft, Clock, BookOpen, ChevronRight, Sparkles, Layers } from 'lucide-react';

interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  status: string;
  thumbnail?: string;
  modules?: { title: string; lessons: any[] }[];
}

// Subject-based color & icon mapping
const subjectStyles: Record<string, { gradient: string; icon: string; glow: string }> = {
  physics: { gradient: 'from-blue-400 via-blue-500 to-indigo-600', icon: '⚛️', glow: 'blue' },
  chemistry: { gradient: 'from-emerald-400 via-emerald-500 to-teal-600', icon: '🧪', glow: 'emerald' },
  math: { gradient: 'from-orange-400 via-orange-500 to-amber-600', icon: '📐', glow: 'orange' },
  biology: { gradient: 'from-pink-400 via-pink-500 to-rose-600', icon: '🧬', glow: 'pink' },
  english: { gradient: 'from-purple-400 via-purple-500 to-violet-600', icon: '📖', glow: 'purple' },
  ict: { gradient: 'from-cyan-400 via-cyan-500 to-teal-600', icon: '💻', glow: 'cyan' },
  default: { gradient: 'from-emerald-400 via-emerald-500 to-teal-600', icon: '📚', glow: 'emerald' },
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
        setCourses(Array.isArray(data) ? data.filter((c: Course) => c.status === 'published') : []);
      } catch (error) {
        console.error('Failed to fetch courses', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 font-sans overflow-hidden">
      {/* Dynamic Deep Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-emerald-600/5 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-blue-600/5 blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }} />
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
                  <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Premium Courses</span>
                </div>
              </div>
            </Link>
            <Link
              href="/teachers"
              className="group relative px-6 py-2.5 rounded-full overflow-hidden hidden sm:block"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute inset-0 rounded-full border border-emerald-500/30 group-hover:border-emerald-500/60 transition-colors duration-500" />
              <span className="relative z-10 text-xs font-black uppercase tracking-widest text-emerald-50 flex items-center gap-2">
                শিক্ষক পরিচিতি <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Header */}
      <div className="relative z-10 pt-24 pb-20 sm:pt-32 sm:pb-32 text-center px-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md shadow-2xl animate-fade-in-up">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-white/80">Exclusive Programs</span>
        </div>
        <h1 className="text-5xl sm:text-7xl font-black tracking-tighter mb-6 bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent drop-shadow-2xl">
          আমাদের কোর্সসমূহ
        </h1>
        <p className="text-lg sm:text-xl text-white/50 font-medium max-w-2xl mx-auto leading-relaxed px-4">
          বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য বিশেষভাবে ডিজাইন করা প্রিমিয়াম কোর্স। সীমিত আসন, ব্যক্তিগত মনোযোগ।
        </p>
      </div>

      {/* Ultra Premium Courses Grid */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4 opacity-50">📚</div>
            <h3 className="text-2xl font-black text-white/60 mb-2">কোনো কোর্স পাওয়া যায়নি</h3>
            <p className="text-sm text-white/30">শীঘ্রই নতুন কোর্স যোগ করা হবে</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-8 lg:gap-12 mt-16">
            {courses.map((course, index) => {
              const style = getSubjectStyle(course.category);
              const hasOutline = course.modules && course.modules.length > 0;
              const lessonCount = course.modules?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0;

              return (
                <div
                  key={course._id}
                  className="group relative rounded-[2.5rem] bg-[#080c16] border border-white/[0.08] hover:border-white/20 transition-all duration-700 flex flex-col mt-16 sm:mt-20"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {/* Dynamic Glow Behind Card */}
                  <div className={`absolute -inset-1 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 blur-2xl rounded-[3rem] bg-${style.glow}-500/20 -z-10`} />

                  {/* Pop-out Thumbnail Section */}
                  <div className="flex justify-center -mt-16 sm:-mt-20 mb-6 px-8 z-10">
                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-[4px] border-[#080c16] bg-[#080c16] shadow-2xl transform group-hover:-translate-y-4 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-700">
                      {/* Inner Glow */}
                      <div className={`absolute inset-0 bg-gradient-to-tr ${style.gradient} opacity-20 group-hover:opacity-40 transition-opacity duration-500 z-10 mix-blend-overlay`} />
                      
                      {course.thumbnail ? (
                        <img 
                          src={course.thumbnail} 
                          alt={course.title} 
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-out" 
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-white/[0.03] to-white/[0.08] flex items-center justify-center">
                          <span className="text-6xl opacity-30 drop-shadow-2xl">{style.icon}</span>
                        </div>
                      )}
                      
                      {/* Subject Badge overlay */}
                      <div className={`absolute top-3 right-3 z-20 bg-gradient-to-r ${style.gradient} px-3 py-1 rounded-xl shadow-xl flex items-center gap-1.5`}>
                        <span className="text-white text-[10px] font-black uppercase tracking-widest">{course.category || 'General'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 p-8 sm:p-10 pt-0 flex flex-col flex-1">
                    {/* Content Header */}
                    <div className="text-center mb-6">
                      <h3 className="text-2xl sm:text-3xl font-black text-white mb-4 tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all leading-tight">
                        {course.title}
                      </h3>
                      
                      <div className="flex justify-center gap-4">
                        {course.duration && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05] shadow-inner backdrop-blur-sm">
                            <Clock className="w-3.5 h-3.5 text-white/50" />
                            <span className="text-[11px] font-bold text-white/80 tracking-wide">{course.duration}</span>
                          </div>
                        )}
                        {hasOutline && (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05] shadow-inner backdrop-blur-sm">
                            <Layers className="w-3.5 h-3.5 text-white/50" />
                            <span className="text-[11px] font-bold text-white/80 tracking-wide">{course.modules?.length} Modules</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-white/50 leading-relaxed mb-8 flex-1 text-center">
                      {course.description || 'বিস্তারিত তথ্যের জন্য আমাদের সাথে যোগাযোগ করুন অথবা সরাসরি কোর্সে ভর্তি হতে পারেন।'}
                    </p>

                    {/* Outline / Syllabus Section */}
                    {hasOutline && (
                      <div className="mb-8 pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2 mb-4 justify-center">
                          <BookOpen className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Course Outline</span>
                        </div>
                        <ul className="space-y-3">
                          {course.modules!.slice(0, 3).map((mod, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className={`mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-gradient-to-r ${style.gradient}`} />
                              <div className="flex-1">
                                <p className="text-xs font-bold text-white/80 leading-tight">{mod.title}</p>
                                {mod.lessons && mod.lessons.length > 0 && (
                                  <p className="text-[10px] text-white/40 mt-0.5">{mod.lessons.length} Lessons</p>
                                )}
                              </div>
                            </li>
                          ))}
                          {course.modules!.length > 3 && (
                            <li className="text-center pt-2">
                              <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">+ {course.modules!.length - 3} More Modules</span>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Bottom Action Row (Price Hidden) */}
                    <div className="pt-6 border-t border-white/5 mt-auto flex justify-center">
                      <Link
                        href={`/register?course=${course._id}`}
                        className={`group/btn relative flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r ${style.gradient} overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:-translate-y-1 w-full justify-center`}
                      >
                        <span className="relative z-10 text-white text-xs font-black uppercase tracking-widest">
                          Enroll Now
                        </span>
                        <ChevronRight className="relative z-10 w-4 h-4 text-white group-hover/btn:translate-x-1 transition-transform" />
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}               ভর্তি হন
                        </span>
                        <ChevronRight className="relative z-10 w-4 h-4 text-white group-hover/btn:translate-x-1 transition-transform" />
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
