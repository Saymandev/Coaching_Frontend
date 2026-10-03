import api from '@/lib/api-client';
import { StudentReview } from '@/types/review';

const unwrap = <T,>(data: T | { data: T }) => ('data' in (data as object) ? (data as { data: T }).data : data as T);

export const ReviewService = {
  mine: async () => unwrap<StudentReview[]>( (await api.get('/review/me')).data ),
  submit: async (payload: Pick<StudentReview, 'rating' | 'comment' | 'photoUrl' | 'videoUrl'>) => unwrap<StudentReview>((await api.post('/review', payload)).data),
  list: async (status = 'pending') => unwrap<StudentReview[]>((await api.get('/review', { params: { status } })).data),
  moderate: async (id: string, status: Extract<StudentReview['status'], 'approved' | 'rejected'>) => unwrap<StudentReview>((await api.patch(`/review/${id}`, { status })).data),
};
