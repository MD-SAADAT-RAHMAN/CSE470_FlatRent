// frontend/src/services/api.js
import axios from 'axios';

// Resolve API base URL from multiple env keys with sensible fallbacks
const resolvedApiUrl =
  import.meta.env?.VITE_API_URL ||
  import.meta.env?.VITE_API_BASE_URL ||
  import.meta.env?.REACT_APP_API_BASE_URL ||
  // If running on Vercel and no env provided, fall back to Render URL
  (typeof window !== 'undefined' && /vercel\.app$/.test(window.location.hostname)
    ? 'https://cse470-flatrent.onrender.com/api'
    : null) ||
  // Local dev default
  'http://localhost:5001/api';

// Expose for quick debugging in console
if (typeof window !== 'undefined') {
  window.__API_BASE_URL__ = resolvedApiUrl;
}

const api = axios.create({
  baseURL: resolvedApiUrl,
  timeout: 10000,             // 10s is safer for slower networks
  // withCredentials: true,   // enable only if you switch to httpOnly cookies
});

// Intercepting request to add the token to the headers if it exists
// Add token if exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Adding token to request:', token.substring(0, 20) + '...');
  } else {
    console.log('No token found in localStorage');
  }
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
export const getPendingApartments = () => api.get('/apartments/pending');
export const featureApartment = (id) => api.patch(`/admin/apartments/${id}/feature`);
export const unfeatureApartment = (id) => api.patch(`/admin/apartments/${id}/unfeature`);

// messages
export const getMyThreads = () => api.get('/messages/threads');
export const startThread = (apartmentId) => api.post('/messages/threads', { apartmentId });
export const startAdminThread = (userId) => api.post('/messages/threads', { userId });
export const getThreadMessages = (threadId) => api.get(`/messages/threads/${threadId}/messages`);
export const sendThreadMessage = (threadId, payload) => api.post(`/messages/threads/${threadId}/messages`, payload);
export const deleteThread = (threadId) => api.delete(`/messages/threads/${threadId}`);

// bookings - new viewing/rental system
export const createViewingBooking = (apartmentId, viewingDate, viewingDuration, viewingNote) =>
  api.post('/bookings/viewing', { apartmentId, viewingDate, viewingDuration, viewingNote });

export const createRentalBooking = (apartmentId, unitNumber, moveInDate, leaseDuration, depositAmount, monthlyRent, rentalNote) =>
  api.post('/bookings/rental', { apartmentId, unitNumber, moveInDate, leaseDuration, depositAmount, monthlyRent, rentalNote });

// Get bookings by type
export const getMyViewingBookings = () => api.get('/bookings/viewing/mine');
export const getMyRentalBookings = () => api.get('/bookings/rental/mine');
export const getIncomingViewingRequests = () => api.get('/bookings/viewing/incoming');
export const getIncomingRentalApplications = () => api.get('/bookings/rental/incoming');

// Legacy booking methods (for backward compatibility)
export const createBooking = (apartmentId, startsAt, note) => api.post('/bookings', { apartmentId, startsAt, note });
export const getMyBookings = () => api.get('/bookings/mine');
export const getIncomingBookings = () => api.get('/bookings/incoming');

// Common booking operations
export const setBookingStatus = (id, status) => api.patch(`/bookings/${id}`, { status });
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);
export const getBookingConfirmation = (id) => api.get(`/bookings/${id}/confirmation`);
export const hardDeleteBooking = (id) => api.delete(`/bookings/${id}`);

// stock availability
export const updateStockAvailability = (apartmentId, stockData) => api.patch(`/apartments/${apartmentId}/stock`, stockData);
export const getApartmentsByAvailability = (status) => api.get(`/apartments/availability?status=${status}`);

// admin
export const getFlags = () => api.get('/admin/flags');
export const setApartmentVisibility = (id, visible) => api.patch(`/admin/apartments/${id}/visibility`, { visible });
export const setUserActive = (id, active) => api.patch(`/admin/users/${id}/active`, { active });
export const setApartmentStatus = (id, status) => api.patch(`/admin/apartments/${id}/status`, { status });

// user management
export const updateProfile = (userData) => api.put('/users/profile', userData);
export const changePassword = (passwordData) => api.put('/users/password', passwordData);
export const getCurrentUser = () => api.get('/users/me');
export const deleteAccount = (currentPassword) => api.delete('/users/me', { data: { currentPassword } });


