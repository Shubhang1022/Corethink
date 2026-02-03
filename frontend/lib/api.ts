import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface StartSessionParams {
  userId?: string;
  subject: string;
  level: 'school' | 'college' | 'competitive';
  examMode?: string;
}

export interface Task {
  taskId: string;
  question: string;
  type: 'mcq' | 'short_answer' | 'problem';
  options?: string[];
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  correctAnswer: string;
}

export interface SubmitAttemptParams {
  sessionId: string;
  userId: string;
  taskId: string;
  taskType: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  timeSpent: number;
  hesitationTime?: number;
  retryCount?: number;
  difficulty: string;
  topic: string;
}

export const apiClient = {
  startSession: async (params: StartSessionParams) => {
    const response = await api.post('/sessions/start-session', params);
    return response.data;
  },

  getTask: async (sessionId: string) => {
    const response = await api.post('/tasks/get-task', { sessionId });
    return response.data;
  },

  submitAttempt: async (params: SubmitAttemptParams) => {
    const response = await api.post('/tasks/submit-attempt', params);
    return response.data;
  },

  getDashboardData: async (userId: string) => {
    const response = await api.get('/dashboard/dashboard-data', {
      params: { userId },
    });
    return response.data;
  },

  getProgressReport: async (userId: string, subject?: string, days?: number) => {
    const response = await api.get('/dashboard/progress-report', {
      params: { userId, subject, days },
    });
    return response.data;
  },

  getAIAnalysis: async (userId: string) => {
    const response = await api.get('/dashboard/ai-analysis', {
      params: { userId },
    });
    return response.data;
  },

  getStudyPlan: async (userId: string, availableTime?: number) => {
    const response = await api.get('/dashboard/study-plan', {
      params: { userId, availableTime },
    });
    return response.data;
  },

  getLearningPatterns: async (userId: string) => {
    const response = await api.get('/dashboard/learning-patterns', {
      params: { userId },
    });
    return response.data;
  },
};
