import * as z from "zod";

export const questionSchema = z.object({
  _id: z.string().optional(),
  id: z.string().optional(),
  type: z.union([z.literal('mcq'), z.literal('short_answer'), z.literal('essay'), z.literal('true_false')]),
  questionText: z.string().optional().default(''),
  options: z.array(z.string()).optional(),
  optionImageUrls: z.array(z.string()).optional(),
  correctAnswer: z.string().optional(),
  marks: z.number().finite().positive("Marks must be greater than 0"),
  explanation: z.string().optional(),
  explanationImageUrl: z.string().optional(),
  questionImageUrl: z.string().optional(),
  isGraceMark: z.boolean().optional(),
  academicChapterId: z.string().regex(/^[a-f0-9]{64}$/).optional(),
});

export const examSchema = z.object({
  title: z.string().min(5, "Exam title must be at least 5 characters"),
  course: z.string().optional().default(''),
  batch: z.string().optional(),
  batches: z.array(z.string()).optional().default([]),
  examVisibility: z.union([z.literal('offline_only'), z.literal('online_and_offline')]).default('online_and_offline'),
  questions: z.array(questionSchema).min(1, "At least one question is required"),
  durationMinutes: z.number().min(1, "Duration must be at least 1 minute"),
  startTime: z.string().min(1, "Start time index required"),
  endTime: z.string().min(1, "End time index required"),
  status: z.union([
    z.literal('draft'),
    z.literal('scheduled'),
    z.literal('ongoing'),
    z.literal('completed')
  ]),
  examMode: z.union([z.literal('traditional'), z.literal('pdf_omr')]).optional().default('traditional'),
  pdfUrl: z.string().optional(),
  negativeMarking: z.boolean(),
  negativeMarkPerQuestion: z.number(),
  isPracticeMode: z.boolean(),
  isPublic: z.boolean().optional().default(false),
  sendSmsToPublicParticipants: z.boolean().optional().default(false),
  sendSmsToPublicGuardians: z.boolean().optional().default(false),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  questionsToShow: z.number(),
  maxAttempts: z.number().min(1),
  subject: z.string().optional(),
  paper: z.string().optional(),
  chapters: z.array(z.string()).optional(),
  academicSyllabus: z.array(z.string().regex(/^[a-f0-9]{64}$/)).max(200).optional(),
  globalBonusMarks: z.number().optional(),
  writtenHold: z.boolean().optional(),
  writtenExpectOmr: z.boolean().optional(),
  writtenMaxMarks: z.number().finite().nonnegative().refine(n => Number(n.toFixed(2)) === n, 'Use up to two decimals').optional(),
}).superRefine((exam, ctx) => {
  if (exam.writtenMaxMarks && (exam.globalBonusMarks || exam.isPracticeMode ||
      exam.questions.some(q => q.type !== 'mcq' && q.type !== 'true_false'))) {
    ctx.addIssue({ code: 'custom', path: ['writtenMaxMarks'],
      message: 'Use only objective questions and turn off practice mode and fixed bonus.' });
  }
  if(exam.academicSyllabus!==undefined){
    const ids=exam.academicSyllabus,selected=new Set(ids);
    if(!ids.length||selected.size!==ids.length)ctx.addIssue({code:'custom',path:['academicSyllabus'],message:'Add one or more unique chapter folders'});
    if(exam.examMode==='pdf_omr')ctx.addIssue({code:'custom',path:['academicSyllabus'],message:'Structured syllabus is currently available for traditional exams only'});
    const used=new Set<string>();
    exam.questions.forEach((q,i)=>{if(!q.academicChapterId||!selected.has(q.academicChapterId))ctx.addIssue({code:'custom',path:['questions',i,'academicChapterId'],message:'Select a chapter folder'});else used.add(q.academicChapterId);});
    if(ids.some(id=>!used.has(id)))ctx.addIssue({code:'custom',path:['academicSyllabus'],message:'Every selected chapter must contain at least one question'});
  }
  if (!exam.isPublic && !exam.course) {
    ctx.addIssue({ code: 'custom', path: ['course'], message: 'Course framework must be selected for a private exam' });
  }
  if (!exam.isPublic && (!exam.batches || exam.batches.length === 0)) {
    ctx.addIssue({ code: 'custom', path: ['batches'], message: 'At least one batch must be selected for a private exam' });
  }
});

export type ExamFormData = z.infer<typeof examSchema>;
export type Question = z.infer<typeof questionSchema>;

export interface Exam {
  _id: string;
  title: string;
  course: {
    _id: string;
    title: string;
  };
  batch?: {
    _id: string;
    name: string;
  };
  batches?: {
    _id: string;
    name: string;
  }[];
  examVisibility?: 'offline_only' | 'online_and_offline';
  questions: Question[];
  totalMarks: number;
  globalBonusMarks?: number;
  writtenMaxMarks?: number;
  writtenHold?: boolean;
  writtenExpectOmr?: boolean;
  passingMarks?: number;
  durationMinutes: number;
  startTime: string;
  endTime: string;
  status: 'draft' | 'scheduled' | 'ongoing' | 'completed';
  negativeMarking: boolean;
  negativeMarkPerQuestion: number;
  isPracticeMode: boolean;
  isPublic?: boolean;
  sendSmsToPublicParticipants?: boolean;
  sendSmsToPublicGuardians?: boolean;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  questionsToShow: number;
  maxAttempts: number;
  subject?: string;
  paper?: string;
  chapters?: string[];
  academicSyllabus?: string[];
  examMode?: 'traditional' | 'pdf_omr';
  pdfUrl?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}
