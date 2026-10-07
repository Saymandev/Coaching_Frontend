import api from '@/lib/api-client';
import type { PracticeAttempt, PracticeAvailability, PracticeHistory, PracticeMode, PracticeSource } from '@/types/practice';

export const practiceService = {
  async sources(page: number, search: string, signal?: AbortSignal) {
    return (await api.get<{ data: PracticeSource[]; page: number; totalPages: number }>('/practice-exam/sources', { params: { page, search }, signal })).data;
  },
  async preview(examIds: string[], signal?: AbortSignal) {
    return (await api.post<PracticeAvailability>('/practice-exam/preview', { examIds }, { signal })).data;
  },
  async create(payload: { examIds: string[]; mode: PracticeMode; questionCount: number; durationMinutes: number }) {
    return (await api.post<{ id: string }>('/practice-exam', payload)).data;
  },
  async get(id: string) { return (await api.get<PracticeAttempt>(`/practice-exam/${id}`)).data; },
  async save(id: string, answers: Record<string, number>, revision: number) {
    return (await api.post<{ saved: boolean; revision: number }>(`/practice-exam/${id}/answers`, { answers, revision })).data;
  },
  async submit(id: string, answers: Record<string, number>, revision: number) {
    return (await api.post<PracticeAttempt>(`/practice-exam/${id}/submit`, { answers, revision })).data;
  },
  async history(page: number) {
    return (await api.get<{ data: PracticeHistory[]; hasMore: boolean; page: number }>('/practice-exam/history', { params: { page } })).data;
  },
};

export function practiceError(error: unknown): string {
  const response = (error as { response?: { data?: { message?: string | string[] } } })?.response;
  const message = response?.data?.message;
  return Array.isArray(message) ? message.join(' ') : message || 'Could not reach the server. Please try again.';
}
