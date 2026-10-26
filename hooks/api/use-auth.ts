import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AuthService } from '@/services/api/auth.service';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { resolvePostAuthPath } from '@/lib/auth-redirect';
import { resetStudentAppDownloadPrompt } from '@/lib/student-app-download-prompt';

export const useAuth = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setAuth, logout: clearStore } = useAuthStore();
  const { toast } = useToast();

  const login = useMutation({
    mutationFn: (credentials: any) => AuthService.login(credentials),
    onSuccess: (data) => {
      queryClient.clear();
      resetStudentAppDownloadPrompt();
      setAuth(data.user, data.access_token);
      toast({
        title: 'Signed in',
        description: data.user.mustChangePassword
          ? 'Please set a new password to continue.'
          : 'Welcome back.',
      });

      if (data.user.mustChangePassword) {
        router.push('/set-password');
        return;
      }

      if (typeof data.recoveryAttemptId === 'string' && /^[a-f0-9]{24}$/i.test(data.recoveryAttemptId)) {
        window.history.replaceState(null, '', '/login');
        router.replace(`/courses/exams/${data.recoveryAttemptId}`);
        return;
      }

      const next =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      router.push(resolvePostAuthPath(data.user.role, next));
    },
    onError: (error: any) => {
      toast({
        title: 'Could not sign in',
        description:
        error.response?.status === 401 &&
        /wrong phone or password|invalid credentials/i.test(error.response?.data?.message || '')
          ? 'Phone number or password is incorrect. Check English password digits, spaces, and saved autofill details.'
          : error.response?.data?.message ||
            'Could not reach the server. Check your connection and try again.',
        variant: 'destructive',
      });
    },
  });

  const register = useMutation({
    mutationFn: (userData: any) => AuthService.register(userData),
    onSuccess: (data) => {
      resetStudentAppDownloadPrompt();
      setAuth(data.user, data.access_token);
      toast({
        title: 'Enrollment Successful',
        description: 'Welcome! Your account has been created successfully.',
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
        title: 'Could not create account',
        description: error.response?.data?.message || 'That phone or email is already in use.',
        variant: 'destructive',
      });
    },
  });

  const logout = useMutation({
    mutationFn: (token: string | null) => AuthService.logout(token),
    // Clear client state immediately, but pass the pre-clear token to the
    // backend so this exact session is revoked instead of losing Authorization.
    onMutate: () => {
      const token =
        useAuthStore.getState().token ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('auth_token')
          : null);

      clearStore();
      queryClient.clear();

      return { token };
    },
    onSettled: () => {
      toast({
        title: 'Signed out',
        description: 'You have been signed out.',
      });
      window.location.replace('/login?error=signed_out');
    },
  });

  return {
    login: login.mutate,
    isLoggingIn: login.isPending,
    register: register.mutate,
    isRegistering: register.isPending,
    logout: () => {
      const token =
        useAuthStore.getState().token ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('auth_token')
          : null);
      logout.mutate(token);
    },
    isLoggingOut: logout.isPending,
    error: login.error || register.error,
  };
};
