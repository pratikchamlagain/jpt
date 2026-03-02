import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors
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

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/auth/reset-password', payload),
  getCurrentUser: () => api.get('/auth/me'),
};

// ─── Customer APIs ────────────────────────────────────────────────────────────
export const customerAPI = {
  // Services - public, no auth needed
  getServices: () => api.get('/customer/services'),

  // Bookings - requires customer auth
  createBooking: (data) => api.post('/customer/bookings', data),
  // data shape: { service_id, booking_date, booking_time, location, description (optional) }

  getMyBookings: () => api.get('/customer/bookings'),

  cancelBooking: (id) => api.put(`/customer/bookings/${id}/cancel`),

  // Messaging - get conversation for a booking
  getConversation: (bookingId) => api.get(`/customer/bookings/${bookingId}/conversation`),

  // Send message in a conversation
  sendMessage: (conversationId, message) =>
    api.post(`/customer/conversations/${conversationId}/messages`, { message }),

  // Get messages for a conversation
  getMessages: (conversationId) =>
    api.get(`/customer/conversations/${conversationId}/messages`),
};

// ─── Admin APIs ───────────────────────────────────────────────────────────────
export const adminAPI = {
  // Dashboard Stats
  getStats: () => api.get('/admin/stats'),

  // Profile & Password
  updateProfile: (data) =>
    api.put('/admin/profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  changePassword: (data) => api.put('/admin/change-password', data),

  // Notifications
  getNotifications: (limit = 20) =>
    api.get('/admin/notifications', { params: { limit } }),
  markNotificationRead: (id) => api.put(`/admin/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/admin/notifications/read-all'),

  // Users
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),

  // Technicians
  getAllTechnicians: () => api.get('/admin/technicians'),
  getTechniciansByService: (serviceId) =>
    api.get(`/admin/technicians/service/${serviceId}`),
  createTechnician: (data) => api.post('/admin/technicians', data),
  updateTechnicianStatus: (id, status) =>
    api.put(`/admin/technicians/${id}/status`, status),

  // Bookings
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingById: (id) => api.get(`/admin/bookings/${id}`),
  updateBookingStatus: (id, status) =>
    api.put(`/admin/bookings/${id}/status`, status),
  updateBooking: (id, data) => api.put(`/admin/bookings/${id}`, data),

  // Services
  getAllServices: () => api.get('/admin/services'),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),

  // Revenue
  getRevenueStats: () => api.get('/admin/revenue'),
  getMonthlyRevenue: () => api.get('/admin/revenue/monthly'),

  // Reviews
  getAllReviews: () => api.get('/admin/reviews'),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};

export default api;