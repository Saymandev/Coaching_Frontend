import { z } from 'zod';
import { BD_MOBILE_MESSAGE, isLocalBdMobile, toLocalBdMobile } from '@/lib/bd-phone';

const bdMobileField = z
  .string()
  .min(1, 'Phone number is required')
  .transform((value) => toLocalBdMobile(value) || value)
  .refine((value) => isLocalBdMobile(value), BD_MOBILE_MESSAGE);

const optionalBdMobileField = z
  .string()
  .optional()
  .or(z.literal(''))
  .transform((value) => {
    if (!value || value.trim() === '') return '';
    return toLocalBdMobile(value) || value;
  })
  .refine((value) => value === '' || isLocalBdMobile(value), BD_MOBILE_MESSAGE);

export const studentSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phoneNumber: bdMobileField,
  studentId: z.string().min(2, 'Student ID must be at least 2 characters').optional().or(z.literal('')),
  type: z.enum(['school', 'college', 'university', 'online', 'offline', 'other']),
  institutionName: z.string().optional().or(z.literal('')),
  guardianName: z.string().optional().or(z.literal('')),
  guardianPhone: optionalBdMobileField,
  guardianRelation: z.string().optional().or(z.literal('')),
  sscRoll: z.string().optional(),
  sscRegistration: z.string().optional(),
  hscRoll: z.string().optional(),
  hscRegistration: z.string().optional(),
  board: z.string().optional(),
  avatarUrl: z.string().optional(),
  omrRoll: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  guardian: z.string().optional().or(z.literal('')),
  // On-the-fly Guardian Creation
  createGuardianProfile: z.boolean().optional().default(false),
}).superRefine((val, ctx) => {
  if (val.createGuardianProfile) {
    if (!val.guardianPhone || val.guardianPhone.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Guardian phone is required to create a profile',
        path: ['guardianPhone'],
      });
    } else if (val.guardianPhone === val.phoneNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Guardian phone cannot be identical to student phone',
        path: ['guardianPhone'],
      });
    }
  }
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
    isAccountRestricted?: boolean;
    accountRestrictionReason?: string;
    accountRestrictionChangedAt?: string;
    isChatRestricted?: boolean;
    chatRestrictedUntil?: string;
    chatRestrictionReason?: string;
  };
  omrRoll?: string;
  batches?: Array<{ _id: string; name: string }>;
  isActive: boolean;
  createdAt: string;
}
