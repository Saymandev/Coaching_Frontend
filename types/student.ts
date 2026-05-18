import { z } from 'zod';

export const studentSchema = z.object({
  fullName: z.string().min(3, 'Identity name requires at least 3 characters'),
  email: z.string().email('Invalid institutional email protocol').optional().or(z.literal('')),
  phoneNumber: z.string().min(10, 'Contact sequence too short'),
  studentId: z.string().min(2, 'Student ID must be explicit').optional().or(z.literal('')),
  type: z.enum(['school', 'college', 'university', 'online', 'offline', 'other']),
  institutionName: z.string().optional().or(z.literal('')),
  guardianName: z.string().optional().or(z.literal('')),
  guardianPhone: z.string().optional().or(z.literal('')),
  guardianRelation: z.string().optional().or(z.literal('')),
  sscRoll: z.string().optional(),
  sscRegistration: z.string().optional(),
  hscRoll: z.string().optional(),
  hscRegistration: z.string().optional(),
  board: z.string().optional(),
  avatarUrl: z.string().optional(),
  omrRoll: z.string().optional(),
  password: z.string().min(6, 'Security phrase must be at least 6 characters').optional().or(z.literal('')),
  guardian: z.string().optional().or(z.literal('')),
  // On-the-fly Guardian Creation
  createGuardianProfile: z.boolean().optional().default(false),
  guardianEmail: z.string().email('Invalid guardian email protocol').optional().or(z.literal('')),
  guardianPassword: z.string().min(6, 'Guardian security phrase must be at least 6 characters').optional().or(z.literal('')),
});

export type StudentFormValues = z.infer<typeof studentSchema>;

export interface Student extends Omit<StudentFormValues, 'email'> {
  _id: string;
  email?: string;
  user: {
    _id: string;
    fullName: string;
    email?: string;
    phoneNumber: string;
    avatarUrl?: string;
    isChatRestricted?: boolean;
    chatRestrictedUntil?: string;
    chatRestrictionReason?: string;
  };
  omrRoll?: string;
  isActive: boolean;
  createdAt: string;
}
