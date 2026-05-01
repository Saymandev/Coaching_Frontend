import * as z from "zod";

export const doubtSchema = z.object({
  title: z.string().min(5, "Designation must be at least 5 characters"),
  description: z.string().min(10, "Substantive query description required"),
  course: z.string().min(1, "Course framework must be selected"),
  batch: z.string().min(1, "Batch cohort must be assigned"),
});

export type DoubtFormData = z.infer<typeof doubtSchema>;

export interface DoubtReply {
  _id: string;
  user: {
    _id: string;
    fullName: string;
    role: string;
  };
  content: string;
  attachmentUrl?: string;
  isSolution: boolean;
  upvotes: number;
  createdAt: string;
}

export interface Doubt {
  _id: string;
  title: string;
  description: string;
  attachmentUrl?: string;
  course: { _id: string; title: string };
  batch: { _id: string; name: string };
  student: { _id: string; user?: { fullName: string }; fullName?: string };
  replies: DoubtReply[];
  status: 'PENDING' | 'RESOLVED' | 'CLOSED';
  upvotes: number;
  bountyXP: number;
  isEscalated?: boolean;
  createdAt: string;
  updatedAt: string;
}
