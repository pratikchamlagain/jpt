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
