// frontend/src/services/api.js
import axios from 'axios';

// Prefer env var in production; fall back to local dev URL
const baseURL = import.meta.env?.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL,
  timeout: 10000,             // 10s is safer for slower networks
  // withCredentials: true,   // enable only if you switch to httpOnly cookies
});

// Intercepting request to add the token to the headers if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Optional: normalize errors (you can keep this or remove)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Example: auto-logout on 401
    // if (err?.response?.status === 401) {
    //   localStorage.removeItem('token');
    //   localStorage.removeItem('user');
    //   if (window.location.pathname !== '/login') window.location = '/login';
    // }
    return Promise.reject(err);
  }
);

export default api;
