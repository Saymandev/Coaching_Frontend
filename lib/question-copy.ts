export interface PoolQuestion {
  id: string; questionText: string; questionImageUrl: string; options: string[];
  optionImageUrls: string[]; correctIndex: number; explanation: string;
  explanationImageUrl: string; difficulty: 'easy' | 'medium' | 'hard' | 'unrated';
}
export function copyPoolQuestion(q: PoolQuestion, marks: number) {
  if (!Number.isFinite(marks) || marks < 1 || !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) throw new Error('Invalid question or marks.');
  // Deliberately exclude the original IDs and historical grace designation.
  return { type: 'mcq' as const, questionText: q.questionText, questionImageUrl: q.questionImageUrl,
    options: [...q.options], optionImageUrls: [...q.optionImageUrls],
    correctAnswer: String.fromCharCode(65 + q.correctIndex), marks,
    explanation: q.explanation, explanationImageUrl: q.explanationImageUrl, isGraceMark: false };
}
