import axios from 'axios';

const API_BASE_URL =  'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Essential for cookie-based auth
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (for SPA) or cookie (handled automatically)
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { status, data } = error.response || {};
    
    switch (status) {
      case 401:
        // Auto logout on 401 Unauthorized
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        break;
        
      case 403:
        console.error('Access forbidden:', data?.message);
        break;
        
      case 404:
        console.error('Resource not found:', data?.message);
        break;
        
      case 500:
        console.error('Server error:', data?.message);
        break;
        
      default:
        console.error('API Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;