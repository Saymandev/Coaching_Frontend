import * as z from "zod";

export const paymentMethodSchema = z.union([
  z.literal('cash'), 
  z.literal('bkash'), 
  z.literal('nagad'), 
  z.literal('rocket'), 
  z.literal('card'), 
  z.literal('online')
]);

export const paymentStatusSchema = z.union([
  z.literal('pending'), 
  z.literal('completed'), 
  z.literal('failed'), 
  z.literal('refunded'), 
  z.literal('rejected')
]);

export const paymentSchema = z.object({
  student: z.string().min(1, "Please select a student"),
  enrollment: z.string().optional(),
  enrollmentId: z.string().optional(),
  item: z.string().min(1, "Please select a course or batch"),
  itemModel: z.union([z.literal('Course'), z.literal('Batch')]),
  amount: z.number().min(1, "Amount must be at least 1"),
  method: paymentMethodSchema,
  status: paymentStatusSchema,
  transactionId: z.string().optional(),
  senderNumber: z.string().optional(),
  paymentDate: z.string().optional(),
  couponCode: z.string().optional(),
});

export type PaymentFormData = z.infer<typeof paymentSchema>;

export interface Payment {
  _id: string;
  invoiceId: string;
  student: {
    _id: string;
    user: { fullName: string; email: string; phone?: string; };
  };
  enrollment?: string;
  item: {
    _id: string;
    title?: string;
    name?: string;
  };
  itemModel: 'Course' | 'Batch';
  amount: number;
  discountAmount: number;
  finalAmount: number;
  coupon?: {
    _id: string;
    code: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
  };
  method: string;
  status: string;
  transactionId?: string;
  senderNumber?: string;
  receiptUrl?: string;
  paymentDate: string;
  collectedBy?: {
    _id: string;
    fullName: string;
  };
  createdAt: string;
  updatedAt: string;
}
