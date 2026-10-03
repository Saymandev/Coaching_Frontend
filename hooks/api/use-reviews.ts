import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ReviewService } from '@/services/review-service';
import { useToast } from '@/hooks/use-toast';

export function useMyReviews() {
  return useQuery({ queryKey: ['reviews', 'mine'], queryFn: ReviewService.mine });
}
export function useAdminReviews(status = 'pending') {
  return useQuery({ queryKey: ['reviews', 'admin', status], queryFn: () => ReviewService.list(status) });
}
export function useReviewActions() {
  const queryClient = useQueryClient(); const { toast } = useToast();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['reviews'] });
  const submit = useMutation({ mutationFn: ReviewService.submit, onSuccess: () => { refresh(); toast({ title: 'Review submitted', description: 'It will appear publicly after approval.' }); } });
  const moderate = useMutation({ mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => ReviewService.moderate(id, status), onSuccess: refresh });
  return { submit, moderate };
}
