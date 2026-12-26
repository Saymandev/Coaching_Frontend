export interface Answer {
  questionId: string;
  studentAnswer: string;
  marksObtained: number;
  isCorrect: boolean;
  teacherFeedback?: string;
  fileUrl?: string;
}

export interface Result {
  _id: string;
  exam: {
    _id: string;
    title: string;
    course: { title: string };
    batch: { name: string };
  };
  student: {
    _id: string;
    omrRoll?: string;
    user: { fullName: string; email: string };
  };
  answers: Answer[];
  totalMarksObtained: number;
  writtenMaxMarks?: number;
  writtenMarks?: number;
  writtenAbsent?: boolean;
  writtenAbsentCount?: number;
  netMcqMarks?: number;
  isPassed: boolean;
  submittedAt: string;
  isGraded: boolean;
  isFlagged?: boolean;
  violations?: number;
  submissionSource?: 'online' | 'omr';
  gradedBy?: {
    _id: string;
    fullName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExamResultSummary {
  exam: {
    _id: string;
    title: string;
    totalMarks: number;
  };
  results: Result[];
  averageMarks: number;
  highestMarks: number;
  passCount: number;
  failCount: number;
}
