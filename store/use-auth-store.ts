import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api-client';

interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isChatRestricted?: boolean;
  chatRestrictedUntil?: string;
  chatRestrictionReason?: string;
  avatarUrl?: string;
  phoneNumber?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', token);
          // Set cookies for middleware access
          document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Strict`;
          document.cookie = `user_role=${user.role}; path=/; max-age=86400; SameSite=Strict`;
        }
        set({ user, token });
      },
      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },
      refreshUser: async () => {
        try {
          const { data } = await api.get('/user/me');
          const currentState = get();
          
          // Ensure id is correctly mapped from Mongoose _id or the API response
          const updatedUser = { 
            ...currentState.user, 
            ...data,
            id: data.id || data._id || (currentState.user ? currentState.user.id : null) 
          };
          
          // Re-sync cookies to ensure middleware doesn't trigger a redirect loop
          if (typeof window !== 'undefined' && currentState.token) {
            document.cookie = `auth_token=${currentState.token}; path=/; max-age=86400; SameSite=Strict`;
            document.cookie = `user_role=${updatedUser.role}; path=/; max-age=86400; SameSite=Strict`;
          }

          set({ user: updatedUser });
        } catch (error) {
          console.error('[Auth Store] Failed to refresh identity matrix:', error);
        }
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          // Clear cookies
          document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
          document.cookie = 'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        }
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
