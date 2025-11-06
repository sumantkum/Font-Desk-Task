import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🚀 Making ${config.method?.toUpperCase()} request to: ${config.url}`);
        return config;
      },
      (error) => {
        console.error('🚨 Request error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ Received response for: ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('🚨 Response error:', error);
        
        if (error.response) {
          console.error('Error data:', error.response.data);
        } else if (error.request) {
          console.error('No response received:', error.request);
        }
        
        return Promise.reject(error);
      }
    );
  }

  async get(url, config = {}) {
    const response = await this.client.get(url, config);
    return response.data;
  }

  async post(url, data = {}, config = {}) {
    const response = await this.client.post(url, data, config);
    return response.data;
  }

  async put(url, data = {}, config = {}) {
    const response = await this.client.put(url, data, config);
    return response.data;
  }

  async delete(url, config = {}) {
    const response = await this.client.delete(url, config);
    return response.data;
  }
}

const apiService = new ApiService();

export const api = {
  ai: {
    incomingCall: (data) => apiService.post('/ai/incoming-call', data),
    supervisorResponse: (data) => apiService.post('/ai/supervisor-response', data),
    getPendingRequests: () => apiService.get('/ai/pending-requests'),
    getKnowledgeBase: () => apiService.get('/ai/knowledge-base'),
    getStats: () => apiService.get('/ai/stats'),
  },
  
  health: () => apiService.get('/health'),
};

export default apiService;