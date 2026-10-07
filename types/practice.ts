export type PracticeMode = 'easy' | 'medium' | 'hard' | 'mixed';
export interface PracticeSource { id: string; title: string; subject: string; endTime: string; questionCount: number }
export interface PracticeAvailability { total: number; easy: number; medium: number; hard: number; unrated: number }
export interface PracticeQuestion {
  id: string; questionText: string; questionImageUrl: string; options: string[]; optionImageUrls: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'unrated';
  correctIndex?: number; explanation?: string; explanationImageUrl?: string;
}
export interface PracticeSummary { score: number; total: number; correct: number; wrong: number; skipped: number }
export interface PracticeAttempt {
  id: string; sourceTitles: string[]; mode: PracticeMode; durationMinutes: number;
  startedAt: string; expiresAt: string; serverNow: string; submittedAt: string | null;
  answers: Record<string, number>; revision: number; questions: PracticeQuestion[]; summary: PracticeSummary | null;
}
export interface PracticeHistory {
  id: string; sourceTitles: string[]; mode: PracticeMode; startedAt: string; expiresAt: string;
  submittedAt: string | null; questionCount: number; summary: PracticeSummary | null;
}
