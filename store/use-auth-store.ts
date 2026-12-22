import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api-client';
import { sameTokenSession } from '@/lib/jwt-sid';

let accountStatusRequest = 0;
let lastAppliedAccountStatus = 0;

interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isChatRestricted?: boolean;
  isAccountRestricted?: boolean;
  chatRestrictedUntil?: string;
  chatRestrictionReason?: string;
  avatarUrl?: string;
  phoneNumber?: string;
  mustChangePassword?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  syncCookies: () => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

function writeSessionCookies(token: string, role?: string, mustChangePassword?: boolean) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `auth_ok=1; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  if (role) {
    document.cookie = `user_role=${encodeURIComponent(role)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  }
  document.cookie = `auth_token=${token}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  if (mustChangePassword) {
    document.cookie = `must_change_password=1; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } else {
    document.cookie = `must_change_password=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

function clearSessionCookies() {
  if (typeof document === 'undefined') return;
  const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  document.cookie = `auth_token=; ${expired}`;
  document.cookie = `user_role=; ${expired}`;
          document.cookie = `auth_ok=; ${expired}`;
          document.cookie = `must_change_password=; ${expired}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', token);
          writeSessionCookies(token, user.role, user.mustChangePassword);
        }
        set({ user, token });
      },
      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },
      syncCookies: () => {
        const { token, user } = get();
        if (token) writeSessionCookies(token, user?.role, user?.mustChangePassword);
      },
      refreshUser: async () => {
        const started = get();
        if (!started.token || !started.user?.id) return;
        const request = ++accountStatusRequest;
        try {
          const { data } = await api.get('/auth/account-status');
          const currentState = get();
          if (!currentState.token || (currentState.token !== started.token && !sameTokenSession(started.token, currentState.token)) ||
              request < lastAppliedAccountStatus || currentState.user?.id !== started.user.id ||
              String(data.id || data._id || '') !== started.user.id) return;
          if (typeof data.isAccountRestricted !== 'boolean') return;

          const updatedUser = {
            ...currentState.user,
            ...data,
            id: data.id || data._id || (currentState.user ? currentState.user.id : null),
          };

          if (typeof window !== 'undefined' && currentState.token) {
            writeSessionCookies(currentState.token, updatedUser.role, updatedUser.mustChangePassword);
          }

          lastAppliedAccountStatus = request;
          set({ user: updatedUser });
        } catch (error) {
          console.error('[Auth] Failed to refresh account:', error);
        }
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          clearSessionCookies();
          // Clear Zustand's persisted copy too, otherwise rehydration can
          // briefly restore the previous authenticated state after logout.
          useAuthStore.persist.clearStorage();
        }
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
