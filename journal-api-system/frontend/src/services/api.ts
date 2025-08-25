import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data;
          localStorage.setItem('access_token', access);
          
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Journal {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  owner: string;
}

export interface AuthResponse {
  user: User;
  access: string;
  refresh: string;
}

// Auth API
export const authAPI = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/login/', { username, password });
    return response.data;
  },

  register: async (username: string, email: string, password: string, password_confirm: string): Promise<AuthResponse> => {
    const response = await api.post('/register/', { 
      username, 
      email, 
      password, 
      password_confirm 
    });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
};

// Journal API
export const journalAPI = {
  getJournals: async (): Promise<Journal[]> => {
    const response = await api.get('/journals/');
    return response.data;
  },

  getJournal: async (id: number): Promise<Journal> => {
    const response = await api.get(`/journals/${id}/`);
    return response.data;
  },

  createJournal: async (title: string, content: string): Promise<Journal> => {
    const response = await api.post('/journals/', { title, content });
    return response.data;
  },

  updateJournal: async (id: number, title: string, content: string): Promise<Journal> => {
    const response = await api.put(`/journals/${id}/`, { title, content });
    return response.data;
  },

  deleteJournal: async (id: number): Promise<void> => {
    await api.delete(`/journals/${id}/`);
  },
};

export default api;
