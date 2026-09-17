import * as z from "zod";

export const batchSchema = z.object({
  name: z.string().min(3, "Cohort identity must be at least 3 characters"),
  course: z.string().min(1, "Curriculum framework must be selected"),
  teacher: z.string().min(1, "Instructor assignment is mandatory"),
  startTime: z.string().optional(),
  days: z.string().optional(), // Comma separated, e.g., 'Mon, Wed, Fri'
  maxStudents: z.number().min(1, "Cohort capacity must be at least 1"),
  status: z.union([z.literal('upcoming'), z.literal('ongoing'), z.literal('completed'), z.literal('cancelled')]),
  isStudentSmsEnabled: z.boolean(),
  isGuardianSmsEnabled: z.boolean(),
  price: z.number().optional(),
});

export type BatchFormData = z.infer<typeof batchSchema>;

export interface Batch {
  _id: string;
  name: string;
  course: {
    _id: string;
    title: string;
    price: number;
  };
  teacher: {
    _id: string;
    user: { fullName: string; email: string; };
  };
  startTime?: string;
  days: string[];
  maxStudents: number;
  studentCount?: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  price?: number;
  isStudentSmsEnabled: boolean;
  isGuardianSmsEnabled: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}
