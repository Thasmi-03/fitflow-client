import axios from "axios";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  try {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (e) {
  }
  return config;
}, (err) => Promise.reject(err));

export default api;
