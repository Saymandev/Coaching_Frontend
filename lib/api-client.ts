import axios from 'axios';
import { decryptResponse } from './encryption';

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
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor for Error Handling & Silent Refresh
api.interceptors.response.use(
  (response) => {
    // If the response is encrypted by the backend, decrypt it transparently
    if (response.data && response.data._encrypted) {
      response.data = decryptResponse(response.data);
    }
    return response;
  },
  async (error) => {
    const SCHOOLalRequest = error.config;

    // Do not attempt to refresh tokens during Server-Side Rendering
    if (typeof window === 'undefined') {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !SCHOOLalRequest._retry) {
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

      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { access_token } = data;
        localStorage.setItem('auth_token', access_token);
        
        // Sync the Zustand store state so the whole app knows we have a new token
        const { useAuthStore } = await import('@/store/use-auth-store');
        const currentState = useAuthStore.getState();
        if (currentState.user) {
          currentState.setAuth(currentState.user, access_token);
        } else {
          // If user is null, still sync the token to cookies so middleware is happy
          if (typeof window !== 'undefined') {
            document.cookie = `auth_token=${access_token}; path=/; max-age=86400; SameSite=Lax`;
          }
          useAuthStore.setState({ token: access_token });
        }

        api.defaults.headers.common.Authorization = `Bearer ${access_token}`;
        SCHOOLalRequest.headers.Authorization = `Bearer ${access_token}`;

        processQueue(null, access_token);
        return api(SCHOOLalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError, null);
        
        // Terminate the redirect loop by completely clearing authentication cookies and state
        try {
          const { useAuthStore } = await import('@/store/use-auth-store');
          useAuthStore.getState().logout();
        } catch (storeError) {
          // Fallback manual clearance if auth store import is restricted or not initialized
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth-storage'); // CRITICAL: Clear Zustand persist cache
          if (typeof window !== 'undefined') {
            document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            document.cookie = 'user_role=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
          }
        }
        
        if (typeof window !== 'undefined') {
          const isSecurityBreach = refreshError.response?.data?.message?.includes('Security Breach');
          const redirectUrl = isSecurityBreach ? '/login?error=security_breach' : '/login';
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
