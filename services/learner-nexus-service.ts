import api from '@/lib/api-client';

export const EnrollmentService = {
  getMyEnrollments: async () => {
    const { data } = await api.get('/enrollment/my');
    return data;
  },

  markLessonComplete: async (enrollmentId: string, lessonId: string) => {
    const { data } = await api.patch(`/enrollment/${enrollmentId}/lesson/${lessonId}/complete`);
    return data;
  },

  updateActivity: async (enrollmentId: string, lessonId: string, time: number, keepalive = false) => {
    if (keepalive) {
      const response = await fetch(`${api.defaults.baseURL}/enrollment/${enrollmentId}/activity`, {
        method: 'PATCH', keepalive: true, credentials: 'include',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('auth_token') || ''}` },
        body: JSON.stringify({ lessonId, time }),
      });
      if (!response.ok) throw new Error('Could not save playback position');
      return response.json();
    }
    const { data } = await api.patch(`/enrollment/${enrollmentId}/activity`, { lessonId, time });
    return data;
  }
};

export const DoubtService = {
  getCourseDoubts: async (courseId: string, lessonId?: string) => {
    const { data } = await api.get('/doubt', { params: { course: courseId, lesson: lessonId } });
    return data;
  },

  createDoubt: async (doubtData: any) => {
    const { data } = await api.post('/doubt', doubtData);
    return data;
  }
};

export const ResourceService = {
  getBatchResources: async (batchId: string) => {
    const { data } = await api.get(`/academic-content/resource/batch/${batchId}`);
    return data;
  },

  createResource: async (resourceData: any) => {
    const { data } = await api.post('/academic-content/resource', resourceData);
    return data;
  }
};

export const AssignmentService = {
  getLessonAssignments: async (lessonId: string) => {
    // Assuming we have a way to filter assignments by lesson
    const { data } = await api.get('/assignment', { params: { lesson: lessonId } });
    return data;
  },

  getBatchAssignments: async (batchId: string) => {
    const { data } = await api.get('/assignment', { params: { batch: batchId } });
    return data;
  },

  submitAssignment: async (submitData: any) => {
    const { data } = await api.post('/assignment/submit', submitData);
    return data;
  }
};

export const BatchService = {
  getCourseBatches: async (courseId: string) => {
    const { data } = await api.get('/batch', { params: { course: courseId } });
    return data;
  }
};
