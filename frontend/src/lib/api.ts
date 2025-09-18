import axios from 'axios';

// API 기본 URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

// 타입 정의
interface CreateLiveSessionDto {
  title: string;
  description?: string;
  scheduledAt: string;
  duration: number;
  thumbnail?: string;
}

interface CreateOrderDto {
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: string;
}

// axios 인스턴스 생성
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 - 토큰 자동 추가
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 - 에러 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 시 로그인 페이지로 리다이렉트
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// API 메서드들
export const authAPI = {
  login: (data: { phone: string; userType: string }) =>
    api.post('/api/auth/login', data),
  
  register: (data: { 
    phone: string; 
    userType: string; 
    businessNumber?: string; 
    storeName?: string; 
    address?: string;
  }) => api.post('/api/auth/register', data),
};

export const usersAPI = {
  getProfile: () => api.get('/api/users/profile'),
  updateProfile: (data: {
    name?: string;
    email?: string;
    address?: string;
    preferences?: {
      notifications?: boolean;
      marketing?: boolean;
      language?: string;
      theme?: string;
    };
  }) => api.put('/api/users/profile', data),
  getCurrentUser: () => api.get('/api/users/me'),
};

export const liveSessionsAPI = {
  getAll: () => api.get('/api/live-sessions'),
  getById: (id: string) => api.get(`/api/live-sessions/${id}`),
  create: (data: CreateLiveSessionDto) => api.post('/api/live-sessions', data),
  update: (id: string, data: Partial<CreateLiveSessionDto>) => api.patch(`/api/live-sessions/${id}`, data),
  delete: (id: string) => api.delete(`/api/live-sessions/${id}`),
  updateStatus: (id: string, status: 'scheduled' | 'live' | 'ended') => 
    api.put(`/api/live-sessions/${id}/status`, { status }),
  startStream: (id: string) => api.post(`/api/live-sessions/${id}/stream/start`),
  endStream: (id: string) => api.post(`/api/live-sessions/${id}/stream/end`),
  getStreamInfo: (id: string) => api.get(`/api/live-sessions/${id}/stream/info`),
};

export const ordersAPI = {
  getAll: () => api.get('/api/orders'),
  getById: (id: string) => api.get(`/api/orders/${id}`),
  getByStoreId: (storeId: string) => api.get(`/api/orders/store/${storeId}`),
  getByUserId: (userId: string) => api.get(`/api/orders/user/${userId}`),
  create: (data: CreateOrderDto) => api.post('/api/orders', data),
  update: (id: string, data: Partial<CreateOrderDto>) => api.patch(`/api/orders/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch(`/api/orders/${id}/status`, { status }),
};

// 상품 관련 인터페이스
interface CreateProductDto {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  category?: string;
  images?: string[];
  isFeatured?: boolean;
}

interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  stock?: number;
  category?: string;
  images?: string[];
  isFeatured?: boolean;
}

// 결제 관련 인터페이스
interface PaymentRequest {
  orderId: string;
  amount: number;
  paymentMethod: string;
  paymentDetails?: Record<string, unknown>;
}

interface PaymentResponse {
  success: boolean;
  message?: string;
  paymentId?: string;
  order?: Record<string, unknown>;
}

export const productsAPI = {
  getAll: () => api.get('/api/products'),
  getFeatured: (limit?: number) => api.get(`/api/products/featured${limit ? `?limit=${limit}` : ''}`),
  getOnSale: () => api.get('/api/products/sale'),
  search: (query: string) => api.get(`/api/products/search?q=${encodeURIComponent(query)}`),
  getByCategory: (category: string) => api.get(`/api/products/category/${category}`),
  getById: (id: string) => api.get(`/api/products/${id}`),
  getByStoreId: (storeId: string) => api.get(`/api/products/store/${storeId}`),
  getMyStoreProducts: () => api.get('/api/products/my/store'),
  create: (data: CreateProductDto) => api.post('/api/products', data),
  update: (id: string, data: UpdateProductDto) => api.put(`/api/products/${id}`, data),
  updateStock: (id: string, quantity: number) => api.put(`/api/products/${id}/stock`, { quantity }),
  decreaseStock: (id: string, quantity: number) => api.put(`/api/products/${id}/stock/decrease`, { quantity }),
  increaseStock: (id: string, quantity: number) => api.put(`/api/products/${id}/stock/increase`, { quantity }),
  updateStatus: (id: string, status: boolean) => api.put(`/api/products/${id}/status/${status ? 'active' : 'inactive'}`),
  delete: (id: string) => api.delete(`/api/products/${id}`),
  getStoreStats: (storeId: string) => api.get(`/api/products/store/${storeId}/stats`),
  getMyStoreStats: () => api.get('/api/products/my/store/stats'),
};

export const paymentsAPI = {
  processPayment: (data: PaymentRequest) => api.post<PaymentResponse>('/api/payments/process', data),
  getPaymentStatus: (paymentId: string) => api.get(`/api/payments/${paymentId}/status`),
  getOrderPayments: (orderId: string) => api.get(`/api/payments/order/${orderId}`),
  cancelPayment: (paymentId: string) => api.post(`/api/payments/${paymentId}/cancel`),
};

// 에러 처리 헬퍼
export const apiHelpers = {
  handleError: (error: unknown) => {
    console.error('API Error:', error);
    throw error;
  },

  // 공통 요청 헬퍼
  request: async (config: Record<string, unknown>) => {
    try {
      return await api.request(config);
    } catch (error) {
      return apiHelpers.handleError(error);
    }
  },
};

export default api;