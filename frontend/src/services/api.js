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
// Add token if exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Optional: normalize errors
api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err)
);


export default api;

// ---- Existing helpers ----
export const getFeaturedApartments = (limit = 8) =>
  api.get('/apartments/featured', { params: { limit } });

export const getTrendingApartments = (limit = 8, params = {}) =>
  api.get('/apartments/trending', { params: { limit, ...params } });

export const incrementApartmentView = (id) =>
  api.patch(`/apartments/${id}/view`);

// ---- BUYER ----
export const getMyReviews = () => api.get('/buyer/me/reviews');
export const getMyFavorites = () => api.get('/favorites');

// ---- SELLER ----
export const getMyApartments = () => api.get('/seller/my-apartments');
export const getMyApartmentStats = () => api.get('/seller/my-stats');

// ---- ADMIN ----
export const getAdminMetrics = () => api.get('/admin/metrics');
export const getAdminRecentApartments = () => api.get('/admin/apartments/recent');
export const featureApartment = (id) => api.patch(`/admin/apartments/${id}/feature`);
export const unfeatureApartment = (id) => api.patch(`/admin/apartments/${id}/unfeature`);

// messages
export const getMyThreads = () => api.get('/messages/threads');
export const startThread = (apartmentId) => api.post('/messages/threads', { apartmentId });
export const getThreadMessages = (threadId) => api.get(`/messages/threads/${threadId}/messages`);
export const sendThreadMessage = (threadId, payload) => api.post(`/messages/threads/${threadId}/messages`, payload);

// bookings
export const createBooking = (apartmentId, startsAt, note) => api.post('/bookings', { apartmentId, startsAt, note });
export const getMyBookings = () => api.get('/bookings/mine');
export const getIncomingBookings = () => api.get('/bookings/incoming');
export const setBookingStatus = (id, status) => api.patch(`/bookings/${id}`, { status });
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);
export const getBookingConfirmation = (id) => api.get(`/bookings/${id}/confirmation`);

// stock availability
export const updateStockAvailability = (apartmentId, unitsAvailable) => api.patch(`/apartments/${apartmentId}/stock`, { unitsAvailable });
export const getApartmentsByAvailability = (status) => api.get(`/apartments/availability?status=${status}`);

// admin
export const getFlags = () => api.get('/admin/flags');
export const setApartmentVisibility = (id, visible) => api.patch(`/admin/apartments/${id}/visibility`, { visible });
export const setUserActive = (id, active) => api.patch(`/admin/users/${id}/active`, { active });
export const setApartmentStatus = (id, status) => api.patch(`/admin/apartments/${id}/status`, { status });


