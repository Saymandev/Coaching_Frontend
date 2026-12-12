import api from '@/lib/api-client';
import type { PracticeQuestion } from '@/types/practice';

export const personalLearningEnabled = process.env.NEXT_PUBLIC_PERSONAL_LEARNING_ENABLED === 'true';
export type ReviewSource = 'mistakes' | 'skipped';
export interface ReviewExam { id: string; title: string; submittedAt: string }
export interface ReviewQuestion extends PracticeQuestion { correctIndex: number; previousIndex: number | null; reviewSource: ReviewSource }
export interface SavedQuestion { key: string; resultId: string; questionId: string; title: string; question: ReviewQuestion | null; revision: { streak: number; dueAt: string | null; mastered: boolean; pending: boolean } }
export interface ReviewPage { savedQuestionIds: string[]; title: string; mistakes: number; skipped: number; data: ReviewQuestion[]; totalPages: number; page: number }

export const personalLearningService = {
  async startRevision(key: string) {
    return (await api.post<{ id: string }>('/practice-exam/review/revision/start', { key })).data;
  },
  async syncRevision(key: string) {
    return (await api.post<{ status: 'updated' } | { status: 'pending'; id: string }>('/practice-exam/review/revision/sync', { key })).data;
  },
  async setBookmark(resultId: string, questionId: string, saved: boolean) {
    return (await api.post<{ saved: boolean }>('/practice-exam/review/bookmarks', { resultId, questionId, saved })).data;
  },
  async savedQuestions(page: number, signal: AbortSignal) {
    return (await api.get<{ data: SavedQuestion[]; hasMore: boolean; page: number }>('/practice-exam/review/bookmarks', { params: { page }, signal })).data;
  },
  async practiceSaved(keys: string[]) {
    return (await api.post<{ id: string }>('/practice-exam/review/bookmarks/practice', { keys })).data;
  },
  async sources(page: number, signal: AbortSignal) {
    return (await api.get<{ data: ReviewExam[]; hasMore: boolean; page: number }>('/practice-exam/review/sources', { params: { page }, signal })).data;
  },
  async review(resultId: string, page: number, source: ReviewSource, signal: AbortSignal) {
    return (await api.get<ReviewPage>(`/practice-exam/review/${resultId}`, { params: { page, source }, signal })).data;
  },
  async create(payload: { resultId: string; source: ReviewSource; questionCount: number; durationMinutes: number }) {
    return (await api.post<{ id: string }>('/practice-exam/review', payload)).data;
  },
};
