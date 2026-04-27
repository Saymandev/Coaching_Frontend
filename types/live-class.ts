import * as z from "zod";

export const liveClassSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  course: z.string().optional(),
  batch: z.string().min(1, "Batch assignment is required"),
  teacher: z.string().min(1, "Teacher assignment is required"),
  scheduledAt: z.string().min(1, "Scheduled time is required"),
  durationMinutes: z.number().min(1, "Duration must be at least 1 minute"),
  joinUrl: z.string().url("Must be a valid meeting URL").optional().or(z.literal('')),
  recordingUrl: z.string().url("Must be a valid recording URL").optional().or(z.literal('')),
  status: z.enum(['scheduled', 'live', 'completed', 'cancelled']).default('scheduled'),
});

export type LiveClassFormData = z.infer<typeof liveClassSchema>;

export interface LiveClass {
  _id: string;
  title: string;
  description?: string;
  course?: {
    _id: string;
    title: string;
  };
  batch: {
    _id: string;
    name: string;
  };
  teacher: {
    _id: string;
    user: {
      fullName: string;
    };
  };
  scheduledAt: string;
  durationMinutes: number;
  joinUrl?: string;
  recordingUrl?: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface LiveClassAttendance {
  _id: string;
  liveClass: string;
  student: {
    _id: string;
    user: {
      fullName: string;
      email: string;
    };
  };
  status: 'present' | 'absent';
  remarks?: string;
  joinedAt?: string;
  residencyMinutes: number;
  engagementPoints: number;
}
