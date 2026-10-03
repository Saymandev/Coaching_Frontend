export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface StudentReview {
  _id: string;
  rating?: number;
  comment: string;
  photoUrl?: string;
  videoUrl?: string;
  status: ReviewStatus;
  createdAt?: string;
  student?: { _id?: string; fullName?: string; name?: string; avatarUrl?: string; college?: string };
}
