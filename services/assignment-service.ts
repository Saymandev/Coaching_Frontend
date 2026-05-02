import api from '@/lib/api-client';
import { Assignment, AssignmentFormData } from '@/types/assignment';

export const AssignmentService = {
  getAll: async (params?: any) => {
    // Map frontend filter names to backend expected names
    const mappedParams = { ...params };
    if (mappedParams.courseId) {
      mappedParams.course = mappedParams.courseId;
      delete mappedParams.courseId;
    }
    if (mappedParams.batchId) {
      mappedParams.batch = mappedParams.batchId;
      delete mappedParams.batchId;
    }
    const { data } = await api.get<any>('/assignment', { params: mappedParams });
    return data;
  },

  getBatchAssignments: async (batchId: string) => {
    return AssignmentService.getAll({ batch: batchId });
  },

  getById: async (id: string) => {
    const { data } = await api.get<Assignment>(`/assignment/${id}`);
    return data;
  },

  create: async (assignmentData: AssignmentFormData) => {
    const { data } = await api.post<Assignment>('/assignment', assignmentData);
    return data;
  },

  update: async (id: string, assignmentData: Partial<AssignmentFormData>) => {
    const { data } = await api.patch<Assignment>(`/assignment/${id}`, assignmentData);
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/assignment/${id}`);
    return data;
  },

  getSubmissions: async (assignmentId: string) => {
    const { data } = await api.get(`/assignment/submissions/${assignmentId}`);
    return data;
  },

  gradeSubmission: async (submissionId: string, gradeData: any) => {
    const { data } = await api.patch(`/assignment/grade/${submissionId}`, gradeData);
    return data;
  },

  submit: async (submitData: any) => {
    const { data } = await api.post('/assignment/submit', submitData);
    return data;
  }
};
