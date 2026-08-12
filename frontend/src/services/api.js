const API_BASE_URL = '/api/v1';

export const getAuthToken = () => localStorage.getItem('careernexus_token');
export const setAuthToken = (token) => localStorage.setItem('careernexus_token', token);
export const removeAuthToken = () => localStorage.removeItem('careernexus_token');

export const getCurrentUserLocal = () => {
  const user = localStorage.getItem('careernexus_user');
  return user ? JSON.parse(user) : null;
};

export const setCurrentUserLocal = (user) => {
  localStorage.setItem('careernexus_user', JSON.stringify(user));
};

// Generic Fetch Wrapper
async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData)) {
    options.body = JSON.stringify(options.body);
  } else if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'An unexpected error occurred' }));
    throw new Error(errorData.detail || 'API Request failed');
  }

  return response.json();
}

export const api = {
  // Auth
  register: async (userData) => {
    const res = await request('/auth/register', { method: 'POST', body: userData });
    if (res.access_token) {
      setAuthToken(res.access_token);
      setCurrentUserLocal(res.user);
    }
    return res;
  },
  login: async (credentials) => {
    const res = await request('/auth/login', { method: 'POST', body: credentials });
    if (res.access_token) {
      setAuthToken(res.access_token);
      setCurrentUserLocal(res.user);
    }
    return res;
  },
  getMe: () => request('/auth/me'),

  // Resume
  analyzeResume: (formData) => request('/resume/analyze', { method: 'POST', body: formData }),
  getResumeHistory: () => request('/resume/history'),

  // Aptitude
  getAptitudeQuestions: (category) => request(`/aptitude/questions/${category}`),
  submitAptitudeTest: (data) => request('/aptitude/submit', { method: 'POST', body: data }),

  // Coding
  getCodingProblems: (category = '', difficulty = '') => {
    const query = new URLSearchParams();
    if (category) query.append('category', category);
    if (difficulty) query.append('difficulty', difficulty);
    return request(`/coding/problems?${query.toString()}`);
  },
  getProblemDetail: (slug) => request(`/coding/problems/${slug}`),
  executeCode: (data) => request('/coding/execute', { method: 'POST', body: data }),

  // DSA Tracker
  getDsaTracker: () => request('/dsa-tracker/'),
  updateDsaStatus: (data) => request('/dsa-tracker/update', { method: 'POST', body: data }),

  // Mock Interview
  startInterview: (data) => request('/interview/start', { method: 'POST', body: data }),
  sendInterviewMessage: (data) => request('/interview/message', { method: 'POST', body: data }),
  finishInterview: (interviewId) => request(`/interview/${interviewId}/finish`, { method: 'POST' }),
  getInterviewFeedback: (interviewId) => request(`/interview/${interviewId}/feedback`),

  // Dashboard & Leaderboard
  getDashboardStats: () => request('/dashboard/'),
  getLeaderboard: () => request('/dashboard/leaderboard'),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  addCodingProblem: (data) => request('/admin/problem', { method: 'POST', body: data }),
  addAptitudeQuestion: (data) => request('/admin/aptitude', { method: 'POST', body: data }),
};
