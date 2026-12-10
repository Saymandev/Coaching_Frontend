import * as z from "zod";

export const enrollmentSchema = z.object({
  student: z.string().min(1, "Student identity must be selected"),
  batch: z.string().min(1, "Batch must be assigned"),
  enrollmentType: z.union([z.literal('manual'), z.literal('onlinePurchase')]),
  modalityChoice: z.union([z.literal('full'), z.literal('installments')]),
  totalAmount: z.number().min(0, "Total amount cannot be negative"),
  paidAmount: z.number().min(0),
  overdueDate: z.string().optional(),
  autoRestrictOnOverdue: z.boolean().optional(),
  status: z.union([
    z.literal('PENDING'), 
    z.literal('ACTIVE'), 
    z.literal('OVERDUE'), 
    z.literal('CANCELLED'),
    z.literal('BLOCKED'),
    z.literal('COMPLETED'), 
    z.literal('PAID_IN_FULL')
  ]),
  couponCode: z.string().optional(),
});

export type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

export interface Enrollment {
  _id: string;
  student: {
    _id: string;
    user: { fullName: string; email: string; };
  };
  batch: {
    _id: string;
    name: string;
    course: { title: string; };
  };
  overdueDate?: string;
  autoRestrictOnOverdue?: boolean;
  paymentRestrictionActive?: boolean;
  paymentRestrictionHistory?: { event: string; at: string; reason: string }[];
  status: 'PENDING' | 'ACTIVE' | 'OVERDUE' | 'CANCELLED' | 'PAID_IN_FULL' | 'BLOCKED' | 'COMPLETED';
  progressPercentage: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  couponCode?: string;
  discountAmount: number;
  enrollmentType: 'manual' | 'onlinePurchase';
  modalityChoice: 'full' | 'installments';
  enrollmentDate: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  initialPaymentId?: string;
  initialInvoiceNumber?: string;
}
