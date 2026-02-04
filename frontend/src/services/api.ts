import axios from 'axios';
import type { AuthResponse, Wallet, Transaction, FundingRequest, FundingResponse, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: async (data: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    countryCode?: string;
    region?: string;
  }): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/register', data);
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/login', { email, password });
    return response.data;
  },
};

export const walletAPI = {
  getAllWallets: async (): Promise<Wallet[]> => {
    const response = await api.get<{ wallets: Wallet[] }>('/api/wallet');
    return response.data.wallets;
  },

  getWallet: async (currency: 'INR' | 'GBP' | 'USD'): Promise<Wallet> => {
    const response = await api.get<Wallet>(`/api/wallet/${currency}`);
    return response.data;
  },
};

export const fundingAPI = {
  fundWallet: async (data: FundingRequest): Promise<FundingResponse> => {
    const response = await api.post<FundingResponse>('/api/funding', data);
    return response.data;
  },
};

export const transactionAPI = {
  getTransactions: async (limit = 50, offset = 0): Promise<{
    transactions: Transaction[];
    pagination: {
      limit: number;
      offset: number;
      count: number;
    };
  }> => {
    const response = await api.get<{
      transactions: Transaction[];
      pagination: { limit: number; offset: number; count: number };
    }>(`/api/transactions?limit=${limit}&offset=${offset}`);
    return response.data;
  },

  getTransaction: async (transactionId: string): Promise<Transaction> => {
    const response = await api.get<Transaction>(`/api/transactions/${transactionId}`);
    return response.data;
  },
};

export default api;

