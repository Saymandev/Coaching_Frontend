import axios from 'axios';
import { sameTokenSession } from '@/lib/jwt-sid';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Required for HttpOnly refresh cookies
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Interceptor for Auth Tokens
api.interceptors.request.use((config) => {
  // This client defaults to JSON for API requests, but a file upload must keep
  // its FormData body intact. The browser supplies the multipart boundary.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.set('Content-Type', undefined);
  }
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    const requestUrl = config.url || '';
    const isPublicAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/exam-recovery-login') ||
      requestUrl.includes('/auth/register-public') ||
      requestUrl.includes('/auth/refresh');

    // Fresh login/register/refresh requests must never inherit a stale access
    // token from a previous browser session.
    if (token && !isPublicAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor for Error Handling & Silent Refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const SCHOOLalRequest = error.config;

    if (error.response?.status === 403 && error.response?.data?.code === 'ACCOUNT_RESTRICTED') {
      try {
        const { useAuthStore } = await import('@/store/use-auth-store');
        useAuthStore.getState().updateUser({ isAccountRestricted: true });
      } catch { /* The backend still blocks protected requests if the store is unavailable. */ }
    }

    // Do not attempt to refresh tokens during Server-Side Rendering.
    if (typeof window === 'undefined') {
      return Promise.reject(error);
    }

    // Logout is intentionally allowed to fail after local cleanup. Never turn
    // a logout 401 into a refresh request, or the old session can be resurrected.
    const requestUrl = SCHOOLalRequest?.url || '';
    const isPublicAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/exam-recovery-login') ||
      requestUrl.includes('/auth/register-public') ||
      requestUrl.includes('/auth/refresh');

    if (requestUrl.includes('/auth/logout') || isPublicAuthRequest) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !SCHOOLalRequest._retry) {
      const sentAuthorization = SCHOOLalRequest.headers?.Authorization;
      if (typeof sentAuthorization === 'string' && sentAuthorization.startsWith('Bearer ') &&
          !sameTokenSession(sentAuthorization.slice(7), localStorage.getItem('auth_token'))) {
        // Never replay an old device's answer payload under a newly recovered login.
        return Promise.reject(error);
      }
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            SCHOOLalRequest.headers.Authorization = `Bearer ${token}`;
            return api(SCHOOLalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      SCHOOLalRequest._retry = true;
      isRefreshing = true;

      // Remember which client access token triggered this refresh. If logout
      // or another login changes it while refresh is in flight, do not restore
      // the stale session into the browser.
      const refreshStartedWithToken =
        typeof window !== 'undefined'
          ? localStorage.getItem('auth_token')
          : null;

      if (!refreshStartedWithToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { access_token } = data;

        if (
          !localStorage.getItem('auth_token') ||
          localStorage.getItem('auth_token') !== refreshStartedWithToken
        ) {
          const authChangedError = new axios.CanceledError(
            'Authentication state changed while refreshing the session.',
          );
          processQueue(authChangedError, null);
          return Promise.reject(authChangedError);
        }

        localStorage.setItem('auth_token', access_token);
        
        // Sync the Zustand store state so the whole app knows we have a new token
        const { useAuthStore } = await import('@/store/use-auth-store');
        const currentState = useAuthStore.getState();
        if (currentState.user) {
          currentState.setAuth(currentState.user, access_token);
        } else {
          useAuthStore.setState({ token: access_token });
          useAuthStore.getState().syncCookies();
        }

        api.defaults.headers.common.Authorization = `Bearer ${access_token}`;
        SCHOOLalRequest.headers.Authorization = `Bearer ${access_token}`;

        processQueue(null, access_token);
        return api(SCHOOLalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError, null);
        // A failed refresh from the old session must not sign out a newer
        // recovery/login that completed while the request was in flight.
        if (localStorage.getItem('auth_token') !== refreshStartedWithToken) {
          return Promise.reject(refreshError);
        }
        
        // Terminate the redirect loop by completely clearing authentication cookies and state
        try {
          const { useAuthStore } = await import('@/store/use-auth-store');
          if (localStorage.getItem('auth_token') !== refreshStartedWithToken) return Promise.reject(refreshError);
          useAuthStore.getState().logout();
        } catch (storeError) {
          // Fallback manual clearance if auth store import is restricted or not initialized
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth-storage'); // CRITICAL: Clear Zustand persist cache
          if (typeof window !== 'undefined') {
            document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            document.cookie = 'user_role=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            document.cookie = 'auth_ok=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
          }
        }
        
        if (typeof window !== 'undefined') {
          const isSecurityBreach = /signed out|no longer signed in|session expired/i.test(
            refreshError.response?.data?.message || '',
          );
          const next = encodeURIComponent(window.location.pathname + window.location.search);
          const redirectUrl = isSecurityBreach
            ? `/login?error=security_breach&next=${next}`
            : `/login?next=${next}`;
          window.location.href = redirectUrl;
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // --- Institutional Lockdown Sentinel ---
    if (error.response?.status === 503 && error.response?.data?.code === 'MAINTENANCE_MODE_ACTIVE') {
       if (typeof window !== 'undefined' && 
           !window.location.pathname.startsWith('/admin') && 
           window.location.pathname !== '/maintenance'
       ) {
         window.location.href = '/maintenance';
       }
    }

    return Promise.reject(error);
  }
);

export default api;
