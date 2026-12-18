import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (!error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error.response) {
    return 'Cannot reach the server. Make sure the backend is running on port 8094.';
  }
  const data = error.response.data;
  if (typeof data === 'string') return data;
  return data?.message || fallback;
}

export function sanitizePayload(payload) {
  const cleaned = { ...payload };
  for (const [key, value] of Object.entries(cleaned)) {
    if (value === '') {
      cleaned[key] = null;
    }
  }
  return cleaned;
}

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  changePassword: (oldPassword, newPassword) => api.post('/auth/change-password', { oldPassword, newPassword }),
  forgotPassword: (email, password) => api.post('/auth/forgot-password', { email, password }),
};

export const userAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  regeneratePassword: (id) => api.post(`/users/${id}/regenerate-password`),
  delete: (id) => api.delete(`/users/${id}`),
};

export const employeeAPI = {
  getAll: () => api.get('/employees'),
  getById: (id) => api.get(`/employees/${id}`),
  getByStatus: (status) => api.get(`/employees/status/${status}`),
  getBenchEmployees: () => api.get('/employees/bench/available'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  assignProject: (id, projectId, assignedBy, force = false) => api.post(`/employees/${id}/assign-project`, { projectId, assignedBy, force }),
  unassignProject: (assignmentId) => api.post(`/employees/unassign/${assignmentId}`),
  getMyProfile: () => api.get('/employees/me'),
  getMyAssignments: () => api.get('/employees/me/assignments'),
  getAssignments: (id) => api.get(`/employees/${id}/assignments`),
  addMySkill: (data) => api.post('/employees/me/skills', data),
  getPendingSkillApprovals: () => api.get('/employees/skills/approvals'),
  updateSkillApprovalStatus: (id, status) => api.put(`/employees/skills/${id}/approve?status=${status}`),
};

export const projectAPI = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  getByStatus: (status) => api.get(`/projects/status/${status}`),
  getOpenProjects: () => api.get('/projects/open'),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getAssignments: (id) => api.get(`/projects/${id}/assignments`),
};

export const skillAPI = {
  getAll: () => api.get('/skills'),
  getById: (id) => api.get(`/skills/${id}`),
  create: (data) => api.post('/skills', data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  delete: (id) => api.delete(`/skills/${id}`),
};

export const matchingAPI = {
  getMatchesForProject: (projectId) => api.get(`/matching/project/${projectId}`),
};

export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getEmployeesAttention: () => api.get('/dashboard/employees-attention'),
  getBenchAging: () => api.get('/dashboard/bench-aging'),
  getAIInsights: () => api.get('/dashboard/ai-insights'),
  getSkillGaps: () => api.get('/dashboard/skill-gaps'),
  getCostSavings: () => api.get('/dashboard/cost-savings'),
  getUpcomingBench: () => api.get('/dashboard/upcoming-bench'),
  getHiringRecommendations: () => api.get('/dashboard/hiring-recommendations'),
  getEmployeeReplacements: () => api.get('/dashboard/employee-replacements'),
};

export const performanceAPI = {
  getAll: () => api.get('/performance'),
  getByEmployee: (employeeId) => api.get(`/performance/employee/${employeeId}`),
  getMyRecords: () => api.get('/performance/me'),
  analyze: (employeeId) => api.post(`/performance/employee/${employeeId}/analyze`),
  analyzeCustom: (employeeId, metrics) => api.post(`/performance/employee/${employeeId}/analyze/custom`, metrics),
  createRecord: (data) => api.post('/performance/records', data),
  getAiStatus: () => api.get('/performance/ai-status'),
};

export const chatAPI = {
  getUsers: () => api.get('/chat/users'),
  getConversations: () => api.get('/chat/conversations'),
  getMessages: (partnerId) => api.get(`/chat/messages/${partnerId}`),
  sendMessage: (partnerId, content) => api.post(`/chat/messages/${partnerId}`, { content }),
  getUnreadCount: () => api.get('/chat/unread-count'),
};

export const leaveAPI = {
  requestLeave: (data) => api.post('/leaves', data),
  getMyLeaves: () => api.get('/leaves/me'),
  getAllLeaves: () => api.get('/leaves'),
  updateStatus: (id, status) => api.put(`/leaves/${id}/status?status=${status}`),
};

export const announcementAPI = {
  getAnnouncements: () => api.get('/announcements'),
  createAnnouncement: (data) => api.post('/announcements', data),
  getUnreadCount: () => api.get('/announcements/unread-count'),
  markAsRead: () => api.post('/announcements/mark-read'),
};

export default api;
