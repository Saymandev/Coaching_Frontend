import Link from 'next/link';
import { ArrowLeft, Sparkles, BookOpen, GraduationCap, ChevronRight, Link as LinkIcon, User, Star } from 'lucide-react';

export const revalidate = 3600; // Cache for 1 hour

interface Teacher {
  _id: string;
  user?: {
    fullName: string;
    avatarUrl?: string;
  };
  bio: string;
  specialization: string[];
  educationalBackground: string;
  experienceYears: number;
}

const teacherStyles = [
  {
    accent: "emerald",
    gradient: "from-emerald-300 via-emerald-500 to-teal-500",
    softBg: "bg-emerald-400/[0.06]",
    borderHover: "hover:border-emerald-400/20",
    glow: "hover:shadow-emerald-500/[0.08]",
  },
  {
    accent: "blue",
    gradient: "from-sky-300 via-blue-500 to-indigo-500",
    softBg: "bg-blue-400/[0.06]",
    borderHover: "hover:border-blue-400/20",
    glow: "hover:shadow-blue-500/[0.08]",
  },
  {
    accent: "indigo",
    gradient: "from-indigo-300 via-indigo-500 to-violet-500",
    softBg: "bg-indigo-400/[0.06]",
    borderHover: "hover:border-indigo-400/20",
    glow: "hover:shadow-indigo-500/[0.08]",
  }
];

async function getTeachers(): Promise<Teacher[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/teacher?limit=50&_v=2`, {
      next: { revalidate: 3600 }
    });
    if (!res.ok) {
      console.error('Teacher API returned error:', res.status, res.statusText);
      return [];
    }
    const json = await res.json();
    return Array.isArray(json.data) ? json.data : (Array.isArray(json) ? json : []);
  } catch (error) {
    console.error('Failed to fetch teachers:', error);
    return [];
  }
}

export default async function TeachersPage() {
  const teachers = await getTeachers();
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 font-sans">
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
                  <img src="/logo.png?v=20261019" alt="Logo" className="w-8 h-8 object-contain" />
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

<main className="relative z-10">

  {/* Background atmosphere - page content only */}
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.04] blur-[120px]" />
    <div className="absolute -right-40 top-[35%] h-[550px] w-[550px] rounded-full bg-indigo-500/[0.04] blur-[130px]" />
  </div>

  {/* =====================================================
      HERO
  ====================================================== */}
  <section className="relative px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8">

    <div className="mx-auto max-w-4xl text-center">

      {/* Badge */}
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.05] px-3.5 py-2 shadow-[0_0_30px_rgba(16,185,129,0.05)] backdrop-blur-xl">
        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />

        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-200/80 sm:text-[11px]">
          World-Class Instructors
        </span>
      </div>

      {/* Heading */}
      <h1 className="mx-auto max-w-4xl text-4xl font-black leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
        আমাদের{" "}
        <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
          শিক্ষক পরিচিতি
        </span>
      </h1>

      {/* Description */}
      <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/45 sm:text-base sm:leading-7">
        দেশের সেরা বিশ্ববিদ্যালয়গুলোর মেধাবী ও অভিজ্ঞ শিক্ষকদের
        সরাসরি তত্ত্বাবধানে আপনার ভর্তি প্রস্তুতি আরও পরিকল্পিত,
        সহজ ও কার্যকর হোক।
      </p>

    </div>
  </section>

  {/* =====================================================
      TEACHER GRID
  ====================================================== */}
  <section className="relative px-4 pb-24 sm:px-6 lg:px-8 lg:pb-32">

    <div className="mx-auto max-w-[1180px]">

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {teachers.length === 0 ? (
          <div className="col-span-full mx-auto flex min-h-[400px] max-w-lg items-center justify-center">
            <div className="w-full rounded-[26px] border border-white/[0.07] bg-[#080d18] p-8 text-center shadow-2xl sm:p-12">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025]">
                <User className="h-7 w-7 text-white/30" />
              </div>
              <h3 className="text-xl font-black text-white/80">কোনো শিক্ষক পাওয়া যায়নি</h3>
              <p className="mt-2 text-sm leading-6 text-white/35">শীঘ্রই নতুন শিক্ষক যোগ করা হবে।</p>
            </div>
          </div>
        ) : (
          teachers.map((rawTeacher, index) => {
            const style = teacherStyles[index % teacherStyles.length];
            const name = rawTeacher.user?.fullName || "Unknown Instructor";
            
            const teacher = {
              ...rawTeacher,
              name,
              avatar: rawTeacher.user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff&size=512`,
              designation: "Lead Instructor",
              ...style
            };

            return (
              <article
                key={teacher._id || index}
            className={`
              group relative overflow-hidden
              rounded-[26px]
              border border-white/[0.07]
              bg-[#080d18]/90
              backdrop-blur-xl
              shadow-[0_20px_70px_rgba(0,0,0,0.25)]
              transition-all duration-500
              hover:-translate-y-1
              ${teacher.borderHover}
              ${teacher.glow}
            `}
          >

            {/* Accent glow */}
            <div
              className={`
                pointer-events-none absolute
                -right-24 -top-24
                h-56 w-56
                rounded-full
                blur-[90px]
                opacity-0
                transition-opacity duration-500
                group-hover:opacity-100
                ${teacher.softBg}
              `}
            />

            {/* Card top accent line */}
            <div
              className={`
                absolute inset-x-0 top-0 h-px
                bg-gradient-to-r
                ${teacher.gradient}
                opacity-40
              `}
            />

            <div className="relative p-5 sm:p-6 lg:p-7">

              {/* =========================================
                  PROFILE HEADER
              ========================================== */}
              <div className="flex items-start gap-4">

                {/* Avatar */}
                <div className="relative shrink-0">

                  <div
                    className={`
                      absolute -inset-1
                      rounded-[18px]
                      bg-gradient-to-br
                      ${teacher.gradient}
                      opacity-20
                      blur-md
                      transition duration-500
                      group-hover:opacity-40
                    `}
                  />

                  <div
                    className={`
                      relative
                      h-[82px] w-[82px]
                      overflow-hidden
                      rounded-[18px]
                      border
                      border-white/10
                      bg-[#0c1320]
                      shadow-xl
                      sm:h-[92px] sm:w-[92px]
                    `}
                  >
                    <img
                      src={teacher.avatar}
                      alt={teacher.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Experience */}
                  <div
                    className={`
                      absolute -bottom-2 -right-2
                      rounded-full
                      border-[3px]
                      border-[#080d18]
                      bg-gradient-to-r
                      ${teacher.gradient}
                      px-2.5 py-1
                      shadow-lg
                    `}
                  >
                    <span className="whitespace-nowrap text-[9px] font-black tracking-wide text-white">
                      {teacher.experienceYears}Y+ EXP
                    </span>
                  </div>
                </div>

                {/* Identity */}
                <div className="min-w-0 flex-1 pt-1">

                  <h2 className="text-lg font-black leading-tight tracking-tight text-white transition-colors group-hover:text-white sm:text-xl">
                    {teacher.name}
                  </h2>

                  <p
                    className={`
                      mt-1.5
                      text-[10px]
                      font-black
                      uppercase
                      tracking-[0.16em]
                      bg-gradient-to-r
                      ${teacher.gradient}
                      bg-clip-text
                      text-transparent
                    `}
                  >
                    {teacher.designation}
                  </p>

                </div>
              </div>

              {/* =========================================
                  QUALIFICATION
              ========================================== */}
              <div className="mt-6">
                <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0 text-white/40" />

                  <span className="truncate text-[10px] font-semibold text-white/65 sm:text-[11px]">
                    {teacher.educationalBackground}
                  </span>
                </div>
              </div>

              {/* =========================================
                  BIO
              ========================================== */}
              <p className="mt-5 min-h-[66px] text-[12px] leading-6 text-white/45 sm:text-[13px]">
                {teacher.bio}
              </p>

              {/* =========================================
                  DIVIDER
              ========================================== */}
              <div className="my-5 h-px bg-white/[0.06]" />

              {/* =========================================
                  SUBJECTS
              ========================================== */}
              <div className="flex min-h-[32px] flex-wrap gap-2">

                {teacher.specialization.map((spec) => (
                  <span
                    key={spec}
                    className="
                      rounded-full
                      border border-white/[0.08]
                      bg-white/[0.025]
                      px-3 py-1.5
                      text-[9px]
                      font-black
                      uppercase
                      tracking-[0.12em]
                      text-white/55
                      transition-all duration-300
                      group-hover:border-white/10
                      group-hover:bg-white/[0.05]
                      group-hover:text-white/80
                    "
                  >
                    {spec}
                  </span>
                ))}

              </div>

              {/* =========================================
                  ACTIONS
              ========================================== */}
              <div className="mt-6 grid grid-cols-3 gap-2">

                <a
                  href="#"
                  aria-label={`View profile of ${teacher.name}`}
                  className="
                    flex min-h-[44px]
                    items-center justify-center gap-1.5
                    rounded-xl
                    border border-white/[0.07]
                    bg-white/[0.02]
                    text-[10px]
                    font-bold
                    text-white/45
                    transition-all duration-300
                    hover:border-emerald-400/20
                    hover:bg-emerald-400/[0.05]
                    hover:text-white
                  "
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden xs:inline">Profile</span>
                </a>

                <a
                  href="#"
                  aria-label={`View courses of ${teacher.name}`}
                  className="
                    flex min-h-[44px]
                    items-center justify-center gap-1.5
                    rounded-xl
                    border border-white/[0.07]
                    bg-white/[0.02]
                    text-[10px]
                    font-bold
                    text-white/45
                    transition-all duration-300
                    hover:border-blue-400/20
                    hover:bg-blue-400/[0.05]
                    hover:text-white
                  "
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span className="hidden xs:inline">Courses</span>
                </a>

                <a
                  href="#"
                  aria-label={`Favorite ${teacher.name}`}
                  className="
                    flex min-h-[44px]
                    items-center justify-center gap-1.5
                    rounded-xl
                    border border-white/[0.07]
                    bg-white/[0.02]
                    text-[10px]
                    font-bold
                    text-white/45
                    transition-all duration-300
                    hover:border-violet-400/20
                    hover:bg-violet-400/[0.05]
                    hover:text-white
                  "
                >
                  <Star className="h-3.5 w-3.5" />
                  <span className="hidden xs:inline">Favorite</span>
                </a>

              </div>

            </div>
              </article>
            );
          })
        )}

      </div>

      <div className="mt-10 overflow-hidden rounded-[28px] border border-emerald-400/15 bg-gradient-to-r from-emerald-500/[0.12] via-[#0b1720] to-cyan-500/[0.08] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:mt-14 sm:p-9 lg:flex lg:items-center lg:justify-between lg:gap-8">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-300">Guidance that stays with you</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">সঠিক শিক্ষক, সঠিক পরিকল্পনা, আত্মবিশ্বাসী প্রস্তুতি।</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">আমাদের কোর্সগুলো দেখুন এবং আপনার লক্ষ্য অনুযায়ী প্রস্তুতি শুরু করুন।</p>
        </div>
        <Link href="/our-courses" className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-xs font-black uppercase tracking-widest text-[#03120e] transition-transform hover:scale-[1.03] lg:mt-0">
          কোর্সসমূহ দেখুন <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>

</main>
    </div>
  );
}
