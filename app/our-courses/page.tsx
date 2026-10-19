import Link from 'next/link';
import { ArrowLeft, Clock, BookOpen, ChevronRight, Sparkles, Layers, GraduationCap } from 'lucide-react';

// Newly published courses must be visible immediately.
export const dynamic = 'force-dynamic';

interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  status: string;
  thumbnail?: string;
  features?: string[];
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

async function getCourses(): Promise<Course[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/course?limit=50`, {
      cache: 'no-store'
    });
    if (!res.ok) return [];
    const json = await res.json();
    const data = json.data || json || [];
    return Array.isArray(data) ? data.filter((c: Course) => c.status === 'published') : [];
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    return [];
  }
}

export default async function PublicCoursesPage() {
  const courses = await getCourses();

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 font-sans">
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
                  <img src="/logo.png?v=20261019" alt="Logo" className="w-8 h-8 object-contain" />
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

<main className="relative z-10">

  {/* Background atmosphere */}
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute -right-40 top-32 h-[560px] w-[560px] rounded-full bg-emerald-500/[0.035] blur-[130px]" />
    <div className="absolute -left-40 top-[45%] h-[520px] w-[520px] rounded-full bg-blue-500/[0.035] blur-[130px]" />
  </div>

  {/* =====================================================
      HERO
  ====================================================== */}
  <section className="relative px-4 pb-8 pt-12 sm:px-6 sm:pb-10 sm:pt-16 lg:px-8">

    <div className="mx-auto max-w-4xl text-center">

      {/* Badge */}
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.05] px-3.5 py-2 backdrop-blur-xl">
        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />

        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/80 sm:text-[11px]">
          Exclusive Programs
        </span>
      </div>

      {/* Heading */}
      <h1 className="text-4xl font-black leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
        আমাদের{" "}
        <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
          কোর্সসমূহ
        </span>
      </h1>

      <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
        বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির জন্য বিশেষভাবে ডিজাইন করা
        প্রিমিয়াম কোর্স। সঠিক গাইডলাইন, ধারাবাহিক অনুশীলন এবং
        লক্ষ্যভিত্তিক প্রস্তুতি।
      </p>

    </div>
  </section>

  {/* =====================================================
      COURSES
  ====================================================== */}
  <section className="relative px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">

    <div className="mx-auto max-w-[1280px]">

      {courses.length === 0 ? (

        /* Empty */
        <div className="mx-auto flex min-h-[400px] max-w-lg items-center justify-center">

          <div className="w-full rounded-[26px] border border-white/[0.07] bg-[#080d18] p-8 text-center shadow-2xl sm:p-12">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025]">
              <BookOpen className="h-7 w-7 text-white/30" />
            </div>

            <h3 className="text-xl font-black text-white/80">
              কোনো কোর্স পাওয়া যায়নি
            </h3>

            <p className="mt-2 text-sm leading-6 text-white/35">
              শীঘ্রই নতুন কোর্স যোগ করা হবে।
            </p>

          </div>
        </div>

      ) : (

        <>
          {/* =============================================
              RESULT HEADER
          ============================================== */}
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-400/70">
                Premium Courses
              </p>

              <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
                আপনার জন্য সঠিক কোর্সটি বেছে নিন
              </h2>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-white/[0.07] bg-white/[0.02] px-3 py-2 sm:self-auto">
              <Layers className="h-3.5 w-3.5 text-white/35" />

              <span className="text-[10px] font-bold text-white/45">
                {courses.length}টি কোর্স
              </span>
            </div>

          </div>

          {/* =============================================
              COURSE GRID
          ============================================== */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {courses.map((course) => {

              const style = getSubjectStyle(course.category);

              return (

                <article
                  key={course._id}
                  className="
                    group relative flex h-full flex-col
                    overflow-hidden
                    rounded-[24px]
                    border border-white/[0.07]
                    bg-[#080d18]/95
                    shadow-[0_20px_70px_rgba(0,0,0,0.22)]
                    backdrop-blur-xl
                    transition-all duration-500
                    hover:-translate-y-1
                    hover:border-white/[0.13]
                    hover:shadow-2xl
                  "
                >

                  {/* Accent glow */}
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-400/[0.05] blur-[60px] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  {/* ===================================
                      THUMBNAIL
                  ==================================== */}
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/[0.06]">

                    {course.thumbnail ? (

                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        loading="lazy"
                        className="
                          h-full
                          w-full
                          object-cover
                          transition-transform
                          duration-700
                          ease-out
                          group-hover:scale-[1.04]
                        "
                      />

                    ) : (

                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/[0.025] to-white/[0.06]">

                        <span className="text-4xl opacity-20">
                          {style.icon}
                        </span>

                      </div>
                    )}

                    {/* Image overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-transparent to-transparent opacity-90" />

                    {/* Category */}
                    <div className="absolute right-3 top-3">

                      <span
                        className={`
                          inline-flex
                          rounded-full
                          border border-white/10
                          bg-[#070b14]/80
                          px-2.5 py-1.5
                          text-[8px]
                          font-black
                          uppercase
                          tracking-[0.14em]
                          text-white/85
                          shadow-xl
                          backdrop-blur-md
                        `}
                      >
                        {course.category || "General"}
                      </span>

                    </div>

                  </div>

                  {/* ===================================
                      CARD CONTENT
                  ==================================== */}
                  <div className="relative flex flex-1 flex-col p-5">

                    {/* Title */}
                    <div>

                      <h3 className="line-clamp-2 text-[17px] font-black leading-snug tracking-tight text-white/95 transition-colors group-hover:text-white">
                        {course.title}
                      </h3>

                      {course.description && (
                        <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-white/40">
                          {course.description}
                        </p>
                      )}

                    </div>

                    {/* =================================
                        META
                    ================================== */}
                    {course.duration && (
                      <div className="mt-5 flex items-center gap-2">

                        <div className="flex min-h-[32px] items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5">

                          <Clock className="h-3.5 w-3.5 text-emerald-400/70" />

                          <span className="text-[10px] font-semibold text-white/55">
                            {course.duration}
                          </span>

                        </div>

                      </div>
                    )}

                    {/* Divider */}
                    <div className="my-5 h-px bg-white/[0.06]" />

                    {/* =================================
                        FEATURES
                    ================================== */}
                    <div className="flex-1">

                      <div className="mb-3 flex items-center gap-2">

                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-400/[0.08]">
                          <Sparkles className="h-3 w-3 text-emerald-400" />
                        </span>

                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-white/45">
                          Course Features
                        </span>

                      </div>

                      <ul className="space-y-2.5">

                        {(course.features && course.features.length > 0
                          ? course.features.slice(0, 4)
                          : [
                              "Interactive Live Classes",
                              "Premium Lecture Notes & PDFs",
                              "Weekly Model Tests & Quizzes",
                            ]
                        ).map((feature, idx) => (

                          <li
                            key={idx}
                            className="flex items-start gap-2.5"
                          >

                            <span
                              className={`
                                mt-0.5
                                flex h-4 w-4 shrink-0
                                items-center justify-center
                                rounded-full
                                bg-gradient-to-r
                                ${style.gradient}
                              `}
                            >
                              <svg
                                className="h-2.5 w-2.5 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="3"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </span>

                            <span className="text-[10px] font-medium leading-4 text-white/60">
                              {feature}
                            </span>

                          </li>

                        ))}

                      </ul>

                    </div>

                    <Link href={`/our-courses/${course._id}`} className="mt-5 inline-flex text-xs font-bold text-emerald-300 hover:text-emerald-200">View curriculum <ChevronRight className="ml-1 h-4 w-4" /></Link>

                    {/* =================================
                        CTA
                    ================================== */}
                    <div className="mt-4">

                      <Link
                        href={`/register?course=${course._id}`}
                        className="
                          group/btn
                          flex min-h-[48px]
                          w-full
                          items-center
                          justify-center
                          gap-2
                          rounded-xl
                          bg-gradient-to-r
                          from-emerald-400
                          to-teal-500
                          px-4
                          text-[10px]
                          font-black
                          uppercase
                          tracking-[0.14em]
                          text-[#03120e]
                          shadow-[0_10px_30px_rgba(16,185,129,0.12)]
                          transition-all duration-300
                          hover:-translate-y-0.5
                          hover:shadow-[0_14px_40px_rgba(16,185,129,0.20)]
                        "
                      >

                        <span>
                          Enroll Now
                        </span>

                        <ChevronRight
                          className="
                            h-3.5 w-3.5
                            transition-transform
                            group-hover/btn:translate-x-1
                          "
                        />

                      </Link>

                    </div>

                  </div>
                </article>

              );
            })}

          </div>

          <div className="mt-10 overflow-hidden rounded-[28px] border border-emerald-400/15 bg-gradient-to-r from-emerald-500/[0.12] via-[#0b1720] to-cyan-500/[0.08] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:mt-14 sm:p-9 lg:flex lg:items-center lg:justify-between lg:gap-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-300">Need help choosing?</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">কোন কোর্সটি আপনার জন্য উপযুক্ত?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">রেজিস্ট্রেশন করুন—আমরা আপনার লক্ষ্য অনুযায়ী সঠিক প্রস্তুতির পথ দেখাব।</p>
            </div>
            <Link href="/register" className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-xs font-black uppercase tracking-widest text-[#03120e] transition-transform hover:scale-[1.03] lg:mt-0">
              এখনই শুরু করুন <ChevronRight className="h-4 w-4" />
            </Link>
          </div>


        </>
      )}

    </div>

  </section>

</main>
    </div>
  );
}
