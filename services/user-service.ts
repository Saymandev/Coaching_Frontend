import api from '@/lib/api-client';

export interface User {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: 'admin' | 'teacher' | 'student' | 'guardian' | 'accountant';
  isActive: boolean;
  createdAt: string;
}

export interface UserFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password?: string;
  role: string;
}

export const UserService = {
  getAll: async (params?: any) => {
    const { data } = await api.get('/user', { params });
    return data;
  },
  
  create: async (userData: UserFormData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  update: async (id: string, userData: Partial<UserFormData>) => {
    const { data } = await api.patch(`/user/${id}`, userData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/user/${id}`);
    return data;
  },

  toggleChatRestriction: async (userId: string) => {
    const { data } = await api.patch(`/user/${userId}/chat-restriction`);
    return data;
  },

  setAccountRestriction: async (userId: string, isAccountRestricted: boolean) => {
    const { data } = await api.patch(`/user/${userId}/account-restriction`, { isAccountRestricted });
    return data;
  },

  reactivateUser: async (userId: string) => {
    const { data } = await api.patch(`/user/${userId}/reactivate`);
    return data;
  }
};
