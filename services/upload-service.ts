import api from '@/lib/api-client';

export const UploadService = {
  uploadFile: async (file: File): Promise<{ url: string; duration?: number }> => {
    const formData = new FormData();
    formData.append('file', file);

    // Using a clean header override to ensure browser synthesizes boundary
    const { data } = await api.post<{ url: string; duration?: number }>('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Note: In some Axios versions, we must set headers to undefined 
      // but here we ensure the payload is definitely FormData
    });
    return data;
  },
};
