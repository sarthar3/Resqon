import axios, { AxiosInstance } from 'axios';
import { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth';
import { SOSRequest, Incident, IncidentAnalytics } from '@/types/incident';
import { Responder, Dispatch } from '@/types/responder';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
  },
};

// SOS/Incident endpoints
export const incidentService = {
  reportEmergency: async (data: SOSRequest): Promise<Incident> => {
    const response = await apiClient.post('/sos/create', {
      lat: data.location.latitude,
      lng: data.location.longitude,
      battery: data.batteryLevel ?? 40,
      emergencyType: data.emergencyType,
      description: data.description,
    });
    return response.data;
  },

  getIncidents: async (): Promise<Incident[]> => {
    const response = await apiClient.get('/incidents');
    return response.data;
  },

  getIncidentById: async (id: string): Promise<Incident> => {
    const response = await apiClient.get(`/incidents/${id}`);
    return response.data;
  },

  updateIncidentStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/incidents/${id}`, { status });
    return response.data;
  },

  getMyIncidents: async (): Promise<Incident[]> => {
    const response = await apiClient.get('/incidents/my');
    return response.data;
  },

  getAnalytics: async (): Promise<IncidentAnalytics> => {
    const response = await apiClient.get('/analytics');
    return response.data;
  },

  getNearbyIncidents: async (lat: number, lng: number, radius: number) => {
    const response = await apiClient.get('/incidents/nearby', {
      params: { latitude: lat, longitude: lng, radius },
    });
    return response.data;
  },
};

// Dispatch endpoints
export const dispatchService = {
  createDispatch: async (incidentId: string, responderId: string): Promise<Dispatch> => {
    const response = await apiClient.post('/dispatch', { incidentId, responderId });
    return response.data;
  },

  getDispatch: async (id: string): Promise<Dispatch> => {
    const response = await apiClient.get(`/dispatch/${id}`);
    return response.data;
  },

  updateDispatchStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/dispatch/${id}`, { status });
    return response.data;
  },

  getNearbyResponders: async (lat: number, lng: number, radius: number = 5): Promise<Responder[]> => {
    const response = await apiClient.get('/responders/nearby', {
      params: { latitude: lat, longitude: lng, radius },
    });
    return response.data;
  },
};

// Responder endpoints
export const responderService = {
  register: async (data: any) => {
    const response = await apiClient.post('/responders/register', data);
    return response.data;
  },

  updateStatus: async (status: string) => {
    const response = await apiClient.patch('/responders/status', { status });
    return response.data;
  },

  getResponders: async (): Promise<Responder[]> => {
    const response = await apiClient.get('/responders');
    return response.data;
  },

  getResponder: async (id: string): Promise<Responder> => {
    const response = await apiClient.get(`/responders/${id}`);
    return response.data;
  },

  updateLocation: async (latitude: number, longitude: number) => {
    const response = await apiClient.patch('/responders/location', { latitude, longitude });
    return response.data;
  },

  getMyDetails: async () => {
    const response = await apiClient.get('/responders/me');
    return response.data;
  },
};

// Analytics endpoints
export const analyticsService = {
  getIncidentDistribution: async () => {
    const response = await apiClient.get('/analytics/distribution');
    return response.data;
  },

  getResponseTimes: async () => {
    const response = await apiClient.get('/analytics/response-times');
    return response.data;
  },

  getTrendData: async (days: number = 30) => {
    const response = await apiClient.get('/analytics/trends', { params: { days } });
    return response.data;
  },

  getResponderEfficiency: async () => {
    const response = await apiClient.get('/analytics/responder-efficiency');
    return response.data;
  },

  getRiskZones: async () => {
    const response = await apiClient.get('/analytics/risk-zones');
    return response.data;
  },

  getIncidentPredictions: async () => {
    const response = await apiClient.get('/analytics/predictions');
    return response.data;
  },
};

// Admin endpoints
export const adminService = {
  getSystemStats: async () => {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  },

  getSystemHealth: async () => {
    const response = await apiClient.get('/admin/health');
    return response.data;
  },

  approveResponder: async (responderId: string) => {
    const response = await apiClient.post(`/admin/responders/${responderId}/approve`);
    return response.data;
  },

  rejectResponder: async (responderId: string, reason: string) => {
    const response = await apiClient.post(`/admin/responders/${responderId}/reject`, { reason });
    return response.data;
  },

  getSystemLogs: async () => {
    const response = await apiClient.get('/admin/logs');
    return response.data;
  },

  getPendingResponders: async () => {
    const response = await apiClient.get('/admin/responders/pending');
    return response.data;
  },
};

// AI insights endpoints
export const aiService = {
  getChatResponse: async (messages: any[], incidentId?: string) => {
    const response = await apiClient.post('/ai/chat', {
      messages,
      incidentId,
    });
    return response.data;
  },

  getIncidentAnalysis: async (incidentId: string) => {
    const response = await apiClient.get(`/ai/analyze/${incidentId}`);
    return response.data;
  },

  getPredictiveInsights: async () => {
    const response = await apiClient.get('/ai/insights');
    return response.data;
  },
};

export default apiClient;