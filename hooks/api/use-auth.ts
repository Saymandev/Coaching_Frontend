import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AuthService } from '@/services/api/auth.service';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export const useAuth = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setAuth, logout: clearStore } = useAuthStore();
  const { toast } = useToast();

  const login = useMutation({
    mutationFn: (credentials: any) => AuthService.login(credentials),
    onSuccess: (data) => {
      setAuth(data.user, data.access_token);
      toast({
        title: 'Identity Verified',
        description: 'Access granted to the institutional command center.',
      });
      
      // Dynamic Redirection Protocol
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else if (data.user.role === 'teacher') {
        router.push('/teacher/dashboard');
      } else if (data.user.role === 'guardian') {
        router.push('/guardian/dashboard');
      } else if (data.user.role === 'accountant') {
        router.push('/accountant/dashboard');
      } else {
        router.push('/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: 'Verification Failed',
        description: error.response?.data?.message || 'Invalid institutional credentials.',
        variant: 'destructive',
      });
    },
  });

  const register = useMutation({
    mutationFn: (userData: any) => AuthService.register(userData),
    onSuccess: (data) => {
      setAuth(data.user, data.access_token);
      toast({
        title: 'Enrollment Successful',
        description: 'Welcome to the academy. Your identity has been synthesized.',
      });
      
      // Dynamic Redirection Protocol
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else if (data.user.role === 'teacher') {
        router.push('/teacher/dashboard');
      } else if (data.user.role === 'guardian') {
        router.push('/guardian/dashboard');
      } else if (data.user.role === 'accountant') {
        router.push('/accountant/dashboard');
      } else {
        router.push('/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: 'Enrollment Terminated',
        description: error.response?.data?.message || 'Academic identity conflict detected.',
        variant: 'destructive',
      });
    },
  });

  const logout = useMutation({
    mutationFn: () => AuthService.logout(),
    onSuccess: () => {
      clearStore();
      queryClient.clear();
      toast({
        title: 'Session Terminated',
        description: 'You have safely disconnected from the academy nexus.',
      });
      router.push('/login');
    },
  });

  return {
    login: login.mutate,
    isLoggingIn: login.isPending,
    register: register.mutate,
    isRegistering: register.isPending,
    logout: logout.mutate,
    isLoggingOut: logout.isPending,
    error: login.error || register.error,
  };
};
