import axios from "axios";

// ==========================================
// D'TARANG ADMIN API CONFIGURATION
// ==========================================

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",

  timeout: 30000,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ==========================================
// REQUEST INTERCEPTOR
// Attach Admin JWT Token
// ==========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("dtarang_admin_token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// ==========================================
// RESPONSE INTERCEPTOR
// Handle API Errors
// ==========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response) {
      console.error(
        "Admin API Error:",
        error.response.status,
        error.response.data?.message || error.message,
      );
    } else if (error.request) {
      console.error("API Server Not Responding:", error.message);
    } else {
      console.error("API Request Error:", error.message);
    }

    return Promise.reject(error);
  },
);

export { api };
export default api;
