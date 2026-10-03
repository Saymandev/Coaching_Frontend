import api from '@/lib/api-client';

export const AuthService = {
  login: async (credentials: any) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  register: async (userData: any) => {
    const { data } = await api.post('/auth/register-public', userData);
    return data;
  },

  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  forgotPassword: async (identifier: string) => {
    const { data } = await api.post('/auth/forgot-password', { identifier });
    return data;
  },

  resetPassword: async (resetData: any) => {
    const { data } = await api.post('/auth/reset-password', resetData);
    return data;
  },

  setPassword: async (newPass: string) => {
    const { data } = await api.post('/auth/set-password', { newPass });
    return data;
  },

  refresh: async () => {
    const { data } = await api.post('/auth/refresh');
    return data;
  },
};
