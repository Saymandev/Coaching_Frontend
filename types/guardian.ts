import * as z from "zod";

export const guardianSchema = z.object({
  fullName: z.string().min(3, "Identity Name must be at least 3 characters"),
  email: z.string().email("Invalid institutional email protocol"),
  phoneNumber: z.string().min(10, "Contact sequence is too short"),
  password: z.string().min(6, "Security phrase must be at least 6 characters").optional().or(z.literal('')),
  role: z.literal('guardian'),
  studentIds: z.array(z.string()).optional(),
});

export type GuardianFormData = z.infer<typeof guardianSchema>;

export interface Guardian {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  role: string;
  createdAt: string;
  updatedAt: string;
}
