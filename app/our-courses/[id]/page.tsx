import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, ChevronLeft, Lock, PlayCircle } from 'lucide-react';

// Newly published courses and updated previews must be visible immediately.
export const dynamic = 'force-dynamic';

type Content = {
  _id?: string;
  streamId?: string;
  type: string;
};

type Lesson = {
  _id: string;
  title: string;
  description?: string;
  isPreview?: boolean;
  content?: Content[];
};

type Module = {
  _id: string;
  title: string;
  lessons?: Lesson[];
};

type Course = {
  _id: string;
  title: string;
  description?: string;
  thumbnail?: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

function unwrap<T>(payload: T | { data: T }): T {
  return typeof payload === 'object' && payload !== null && 'data' in payload
    ? (payload as { data: T }).data
    : payload as T;
}

async function getCourse(id: string): Promise<Course | null> {
  try {
    const response = await fetch(`${apiUrl}/course/${id}`, { cache: 'no-store' });
    if (!response.ok) return null;
    return unwrap<Course>(await response.json());
  } catch {
    return null;
  }
}

async function getPublicCurriculum(id: string): Promise<Module[]> {
  try {
    // The curriculum endpoint is deliberately separate from course metadata.
    // It returns public lesson details and stream handles only for preview videos.
    const response = await fetch(`${apiUrl}/content/curriculum/${id}`, { cache: 'no-store' });
    if (!response.ok) return [];
    const curriculum = unwrap<Module[]>(await response.json());
    return Array.isArray(curriculum) ? curriculum : [];
  } catch {
    return [];
  }
}

function PreviewVideo({ lesson }: { lesson: Lesson }) {
  const video = lesson.content?.find((content) => content.type === 'video');
  const handle = video?.streamId || video?._id;

  if (!lesson.isPreview || !handle) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-emerald-400/25 bg-black">
      <video
        controls
        preload="metadata"
        className="aspect-video w-full"
        src={`${apiUrl}/content/stream/${handle}`}
      >
        <track kind="captions" />
        Your browser does not support video playback.
      </video>
    </div>
  );
}

export default async function CourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [course, modules] = await Promise.all([getCourse(id), getPublicCurriculum(id)]);

  if (!course) notFound();

  const previewCount = modules
    .flatMap((module) => module.lessons || [])
    .filter((lesson) => lesson.isPreview).length;

  return (
    <main className="min-h-screen bg-[#030712] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/our-courses" className="inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white">
          <ChevronLeft className="h-4 w-4" />All courses
        </Link>

        <section className="mt-7 overflow-hidden rounded-[32px] border border-white/10 bg-[#080d18]">
          <div className="grid md:grid-cols-[1.1fr_.9fr]">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt="" className="h-full min-h-56 w-full object-cover" />
            ) : (
              <div className="flex min-h-56 items-center justify-center bg-emerald-500/10">
                <BookOpen className="h-16 w-16 text-emerald-300" />
              </div>
            )}
            <div className="p-7 sm:p-10">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300">
                {previewCount} free preview{previewCount === 1 ? '' : 's'}
              </span>
              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">{course.title}</h1>
              {course.description && <p className="mt-4 text-sm leading-7 text-white/60">{course.description}</p>}
              <Link href={`/register?course=${course._id}`} className="mt-7 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-xs font-black uppercase tracking-widest text-[#03120e]">
                Enroll now
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-widest text-emerald-400">Course curriculum</p>
            <h2 className="mt-1 text-2xl font-black">Explore the course outline</h2>
          </div>

          <div className="space-y-4">
            {modules.map((module, index) => (
              <article key={module._id} className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
                <h3 className="text-lg font-black"><span className="mr-3 text-emerald-400">{String(index + 1).padStart(2, '0')}</span>{module.title}</h3>
                <div className="mt-5 space-y-3">
                  {(module.lessons || []).map((lesson, lessonIndex) => (
                    <div key={lesson._id} className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 text-xs text-white/40">{lessonIndex + 1}.</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold">{lesson.title}</h4>
                            {lesson.isPreview ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300"><PlayCircle className="h-3 w-3" />Free preview</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/35"><Lock className="h-3 w-3" />Enrolled students</span>
                            )}
                          </div>
                          {lesson.description && <p className="mt-2 text-sm text-white/50">{lesson.description}</p>}
                          <PreviewVideo lesson={lesson} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
            {modules.length === 0 && <p className="text-white/50">The course outline will be available soon.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
