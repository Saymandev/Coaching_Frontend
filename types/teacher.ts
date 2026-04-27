import * as z from "zod";

export const teacherSchema = z.object({
  fullName: z.string().min(3, "Identity Name must be at least 3 characters"),
  email: z.string().email("Invalid institutional email protocol"),
  phoneNumber: z.string().min(10, "Contact sequence is too short"),
  password: z.string().min(6, "Security phrase must be at least 6 characters").optional().or(z.literal('')),
  avatarUrl: z.string().optional(),
  
  bio: z.string().optional(),
  specialization: z.string().optional(), // Comma-separated or single string
  educationalBackground: z.string().optional(),
  experienceYears: z.number().min(0, "Experience cannot be negative"),
});

export type TeacherFormData = z.infer<typeof teacherSchema>;

export interface Teacher {
  _id: string;
  user: {
    _id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    avatarUrl?: string;
    isActive: boolean;
    isChatRestricted?: boolean;
    chatRestrictedUntil?: string;
    chatRestrictionReason?: string;
  };
  bio?: string;
  specialization: string[];
  educationalBackground?: string;
  experienceYears: number;
  createdAt: string;
  updatedAt: string;
}
