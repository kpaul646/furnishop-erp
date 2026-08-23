import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Public endpoints
export const getCategories = () => api.get('/public/categories');
export const getProducts = (params) => api.get('/public/products', { params });
export const getProductBySlug = (slug) => api.get('/public/products/' + slug);
export const getStores = () => api.get('/public/stores');
export const getFeatured = () => api.get('/public/featured');
export const getActiveAdverts = () => api.get('/adverts/active');
export const getActivePromotions = () => api.get('/adverts/promotions/active');
export const getCountries = () => api.get('/location/countries');
export const getCurrencies = () => api.get('/location/currencies');

// Auth endpoints
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
export const updateProfile = (data) => api.patch('/auth/profile', data);

// Staff endpoints
export const getStaffDashboard = () => api.get('/staff/dashboard');

// Auth header helper
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Auto-attach token
api.interceptors.request.use((config) => {
  if (['post', 'put', 'patch'].includes(config.method)) {
    config.headers['Idempotency-Key'] = crypto.randomUUID();
  }
  const token = localStorage.getItem('token');
  if (token && !config.headers['Authorization']) {
    config.headers['Authorization'] = 'Bearer ' + token;
  }
  return config;
});

export default api;
