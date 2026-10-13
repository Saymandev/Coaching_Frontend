import * as z from "zod";

export const liveClassSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().optional(),
  course: z.string().optional(),
  batch: z.string().min(1, "Batch assignment is required"),
  teacher: z.string().min(1, "Teacher assignment is required"),
  scheduledAt: z.string().min(1, "Scheduled time is required").refine(value => Number.isFinite(new Date(value).getTime()), 'Enter a valid start time'),
  durationMinutes: z.number().int().min(1, "Duration must be at least 1 minute").max(1440, 'Duration must not exceed 24 hours'),
  joinUrl: z.string().url("Must be a valid meeting URL").optional().or(z.literal('')),
  recordingUrl: z.string().url("Must be a valid recording URL").optional().or(z.literal('')),
  status: z.enum(['scheduled', 'live', 'completed', 'cancelled']),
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
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  joinedAt?: string;
  residencyMinutes: number;
  engagementPoints: number;
}
