<<<<<<< HEAD
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("fixly_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("fixly_token");
      localStorage.removeItem("fixly_user");
      window.location.href = "/";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────
export const authAPI = {
  login:          (data)  => api.post("/auth/login", data),
  register:       (data)  => api.post("/auth/register", data),
  getMe:          ()      => api.get("/auth/me"),
  updateProfile:  (data)  => api.put("/auth/update-profile", data),
  changePassword: (data)  => api.put("/auth/change-password", data),
};

// ── Jobs ──────────────────────────────────────────────────────────────────
export const jobAPI = {
  getAvailable: ()   => api.get("/jobs/available"),
  getMyJobs:    ()   => api.get("/jobs/my"),
  getCompleted: ()   => api.get("/jobs/completed"),
  getEarnings:  ()   => api.get("/jobs/earnings"),
  accept:       (id) => api.post(`/jobs/${id}/accept`),
  decline:      (id) => api.post(`/jobs/${id}/decline`),
  complete:     (id, data) => api.post(`/jobs/${id}/complete`, data),
};

// ── Chat ──────────────────────────────────────────────────────────────────
export const chatAPI = {
  getMessages:    (jobId) => api.get(`/chat/${jobId}/messages`),
  sendMessage:    (jobId, data) => api.post(`/chat/${jobId}/messages`, data),
  getUnreadCount: ()      => api.get("/chat/unread-count"),
};

// ── Notifications ─────────────────────────────────────────────────────────
export const notifAPI = {
  getAll:      ()   => api.get("/notifications"),
  markAllRead: ()   => api.put("/notifications/read-all"),
  markRead:    (id) => api.put(`/notifications/${id}/read`),
  delete:      (id) => api.delete(`/notifications/${id}`),
};

export default api;
=======
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAdminRequest = requestUrl.includes('/admin/');

    if (status === 401 || (status === 403 && isAdminRequest)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-changed'));
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/auth/reset-password', payload),
  getCurrentUser: () => api.get('/auth/me'),
};

// ─── Customer ─────────────────────────────────────────────────────────────────
export const customerAPI = {
  // Services
  getServices: () => api.get('/customer/services'),

  // Bookings
  createBooking: (data) => {
    const config = data instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : undefined;
    return api.post('/customer/bookings', data, config);
  },
  getMyBookings: () => api.get('/customer/bookings'),
  cancelBooking: (id) => api.put(`/customer/bookings/${id}/cancel`),

  // Profile
  updateProfile: (data) =>
    api.put('/customer/profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  changePassword: (data) => api.put('/customer/change-password', data),

  // Notifications
  getNotifications: (limit = 20) =>
    api.get('/customer/notifications', { params: { limit, t: Date.now() } }),
  markNotificationRead: (id) => api.put(`/customer/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/customer/notifications/read-all'),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  updateProfile: (data) =>
    api.put('/admin/profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  changePassword: (data) => api.put('/admin/change-password', data),
  getNotifications: (limit = 20) =>
    api.get('/admin/notifications', { params: { limit } }),
  markNotificationRead: (id) => api.put(`/admin/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/admin/notifications/read-all'),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllTechnicians: () => api.get('/admin/technicians'),
  getTechniciansByService: (serviceId) =>
    api.get(`/admin/technicians/service/${serviceId}`),
  createTechnician: (data) => {
    const config = data instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : undefined;
    return api.post('/admin/technicians', data, config);
  },
  updateTechnicianStatus: (id, status) =>
    api.put(`/admin/technicians/${id}/status`, status),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingById: (id) => api.get(`/admin/bookings/${id}`),
  updateBookingStatus: (id, status) =>
    api.put(`/admin/bookings/${id}/status`, status),
  updateBooking: (id, data) => api.put(`/admin/bookings/${id}`, data),
  getAllServices: () => api.get('/admin/services'),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),
  getRevenueStats: () => api.get('/admin/revenue'),
  getMonthlyRevenue: () => api.get('/admin/revenue/monthly'),
  getAllReviews: () => api.get('/admin/reviews'),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};

export default api;
>>>>>>> origin/main
