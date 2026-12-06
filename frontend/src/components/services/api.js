import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// Attach customer authentication token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("dtarang_customer_token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
