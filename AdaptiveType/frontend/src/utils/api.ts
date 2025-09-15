import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Initialize API client for backend and xAI
export class ApiClient {
  private backendClient: AxiosInstance;
  private xaiClient: AxiosInstance;
  private tokens: { backend?: string; xai?: string };

  constructor() {
    // Set up HTTP client with base URLs
    this.backendClient = axios.create({
      baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.xaiClient = axios.create({
      baseURL: process.env.REACT_APP_XAI_URL || 'https://x.ai/api',
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.REACT_APP_XAI_API_KEY}`,
      },
    });

    // Load authentication tokens
    this.tokens = this.loadAuthTokens();
    this.setupInterceptors();
  }

  // Load authentication tokens from localStorage
  private loadAuthTokens = (): { backend?: string; xai?: string } => {
    return {
      backend: localStorage.getItem('backend_token') || undefined,
      xai: localStorage.getItem('xai_token') || undefined,
    };
  };

  // Set up request/response interceptors
  private setupInterceptors = (): void => {
    // Backend client interceptors
    this.backendClient.interceptors.request.use(
      (config) => {
        if (this.tokens.backend) {
          config.headers.Authorization = `Bearer ${this.tokens.backend}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // xAI client interceptors
    this.xaiClient.interceptors.request.use(
      (config) => {
        if (this.tokens.xai) {
          config.headers.Authorization = `Bearer ${this.tokens.xai}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptors for error handling
    [this.backendClient, this.xaiClient].forEach(client => {
      client.interceptors.response.use(
        (response) => response,
        (error) => {
          console.error('API Error:', error.response?.data || error.message);
          return Promise.reject(error);
        }
      );
    });
  };

  // Call backend API
  public callBackend = async <T = any>(
    endpoint: string, 
    data?: any, 
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'POST'
  ): Promise<T> => {
    try {
      // Send HTTP request to backend
      const response: AxiosResponse<T> = await this.backendClient.request({
        method,
        url: endpoint,
        data: method === 'GET' ? undefined : data,
        params: method === 'GET' ? data : undefined,
      });

      // Handle errors and return response
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error);
    }
  };

  // Call xAI API
  public callXaiApi = async <T = any>(
    endpoint: string, 
    data: any
  ): Promise<T> => {
    try {
      // Send query to xAI API with context
      const response: AxiosResponse<T> = await this.xaiClient.post(endpoint, data);
      
      // Handle errors and return response
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error);
    }
  };

  // Handle successful responses
  private handleResponse = <T>(response: AxiosResponse<T>): T => {
    if (response.status >= 200 && response.status < 300) {
      return response.data;
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  };

  // Handle API errors
  private handleError = (error: any): Error => {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.statusText;
      return new Error(`API Error: ${message}`);
    } else if (error.request) {
      // Request was made but no response received
      return new Error('Network Error: No response from server');
    } else {
      // Something else happened
      return new Error(`Request Error: ${error.message}`);
    }
  };

  // Update authentication tokens
  public updateTokens = (tokens: { backend?: string; xai?: string }): void => {
    this.tokens = { ...this.tokens, ...tokens };
    
    if (tokens.backend) {
      localStorage.setItem('backend_token', tokens.backend);
    }
    if (tokens.xai) {
      localStorage.setItem('xai_token', tokens.xai);
    }
  };

  // Clear authentication tokens
  public clearTokens = (): void => {
    this.tokens = {};
    localStorage.removeItem('backend_token');
    localStorage.removeItem('xai_token');
  };
}

// Create singleton instance
const apiClient = new ApiClient();

// Export convenience functions
export const callBackend = apiClient.callBackend.bind(apiClient);
export const callXaiApi = apiClient.callXaiApi.bind(apiClient);
export const updateTokens = apiClient.updateTokens.bind(apiClient);
export const clearTokens = apiClient.clearTokens.bind(apiClient);

export default apiClient;
