import * as z from "zod";

export const assignmentSchema = z.object({
  title: z.string().min(5, "Assignment title must be at least 5 characters"),
  description: z.string().min(10, "Substantive instructions are required"),
  course: z.string().min(1, "Course framework must be selected"),
  batch: z.string().min(1, "Batch cohort must be assigned"),
  lesson: z.string().optional(),
  dueDate: z.string().min(1, "Submission deadline index required"),
  publishDate: z.string().min(1, "Release date index required"),
  status: z.enum(['draft', 'published', 'expired']),
  maxMarks: z.number().min(0, "Max marks cannot be negative"),
});

export type AssignmentFormData = z.infer<typeof assignmentSchema>;

export interface Assignment {
  _id: string;
  title: string;
  description: string;
  course: {
    _id: string;
    title: string;
  };
  batch: {
    _id: string;
    name: string;
  };
  lesson?: {
    _id: string;
    title: string;
  };
  dueDate: string;
  publishDate: string;
  status: 'draft' | 'published' | 'expired';
  maxMarks: number;
  submission?: {
    status: string;
    marksObtained: number;
    teacherFeedback?: string;
    submittedAt: string;
  } | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}
