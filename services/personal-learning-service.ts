import api from '@/lib/api-client';
import type { PracticeQuestion } from '@/types/practice';

export const personalLearningEnabled = process.env.NEXT_PUBLIC_PERSONAL_LEARNING_ENABLED === 'true';
export type ReviewSource = 'mistakes' | 'skipped';
export interface ReviewExam { id: string; title: string; submittedAt: string }
export interface ReviewQuestion extends PracticeQuestion { correctIndex: number; previousIndex: number | null; reviewSource: ReviewSource }
export interface ReviewPage { title: string; mistakes: number; skipped: number; data: ReviewQuestion[]; totalPages: number; page: number }

export const personalLearningService = {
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
