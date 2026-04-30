import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserService, UserFormData } from '@/services/user-service';
import { useToast } from '@/hooks/use-toast';
import { useSession } from '@/hooks/api/use-session';

export const useUsers = (params?: any) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useSession();

  const usersQuery = useQuery({
    queryKey: ['users', params],
    queryFn: () => UserService.getAll(params),
  });

  const createUser = useMutation({
    mutationFn: (data: UserFormData) => UserService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Identity Synthesized",
        description: "New institutional user successfully registered.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Synthesis Terminated",
        description: error.response?.data?.message || "Failed to create user identity.",
        variant: "destructive",
      });
    },
  });

  const updateUser = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UserFormData> }) =>
      UserService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Metadata Recalibrated",
        description: "User identity successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalibration Failed",
        description: error.response?.data?.message || "Failed to update record.",
        variant: "destructive",
      });
    },
  });

  const deleteUser = useMutation({
    mutationFn: (id: string) => UserService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Identity Expunged",
        description: "User successfully removed from institutional ledger.",
      });
    },
    onError: () => {
      toast({
        title: "Expulsion Failed",
        description: "Failed to remove user identity.",
        variant: "destructive",
      });
    },
  });

  const reactivateUser = useMutation({
    mutationFn: (id: string) => UserService.reactivateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Account Reactivated",
        description: "User identity access has been restored.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Reactivation Failed",
        description: error.response?.data?.message || "Failed to restore access.",
        variant: "destructive",
      });
    },
  });

  return {
    users: usersQuery.data?.data || [],
    pagination: usersQuery.data ? {
      total: usersQuery.data.total,
      page: usersQuery.data.page,
      limit: usersQuery.data.limit,
      totalPages: usersQuery.data.totalPages
    } : null,
    isLoading: usersQuery.isLoading,
    createUser,
    updateUser,
    deleteUser,
    reactivateUser,
  };
};
