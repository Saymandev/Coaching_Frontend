export function playbackPosition(enrollment: any, lessonId: string): number {
  const lastId = typeof enrollment?.lastWatchedLesson === 'string'
    ? enrollment.lastWatchedLesson : enrollment?.lastWatchedLesson?._id;
  const saved = enrollment?.lessonWatchPositions?.[lessonId]
    ?? (lastId === lessonId ? enrollment?.lastWatchedTime : 0);
  return typeof saved === 'number' && Number.isFinite(saved) && saved >= 0 ? saved : 0;
}
