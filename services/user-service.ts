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

export interface AccountRestrictionPreview {
  requested: number;
  matched: Array<{
    userId: string;
    fullName: string;
    studentId: string;
    omrRoll?: string;
    isAccountRestricted: boolean;
    accountRestrictionReason?: string;
    accountRestrictionChangedAt?: string;
  }>;
  notFound: string[];
  ambiguous: string[];
}

export interface AccountRestrictionResult {
  requested: number;
  updated: number;
  alreadyInState: number;
  notFound: string[];
  ambiguous: string[];
  changedUserIds: string[];
  auditLogFailures: string[];
}

export interface AccountRestrictionHistoryEvent {
  restricted: boolean;
  reason: string;
  changedAt: string;
  changedBy: { id: string | null; fullName: string };
}

export interface AccountRestrictionHistoryResponse {
  userId: string;
  fullName: string;
  isAccountRestricted: boolean;
  history: AccountRestrictionHistoryEvent[];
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

  getAccountRestrictionHistory: async (userId: string) => {
    const { data } = await api.get<AccountRestrictionHistoryResponse>(
      `/user/account-restrictions/${encodeURIComponent(userId)}/history`,
    );
    return data;
  },

  previewAccountRestrictions: async (identifiers: { userIds?: string[]; rollNumbers?: string[] }) => {
    const { data } = await api.post<AccountRestrictionPreview>('/user/account-restrictions/preview', identifiers);
    return data;
  },

  applyAccountRestrictions: async (payload: { userIds: string[]; isAccountRestricted: boolean; reason: string }) => {
    const { data } = await api.post<AccountRestrictionResult>('/user/account-restrictions/apply', payload);
    return data;
  },

  reactivateUser: async (userId: string) => {
    const { data } = await api.patch(`/user/${userId}/reactivate`);
    return data;
  }
};
