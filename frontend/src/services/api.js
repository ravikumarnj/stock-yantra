import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
};

// Stocks API
export const stocksAPI = {
  getAll: () => api.get('/stocks'),
  getBySymbol: (symbol) => api.get(`/stocks/${symbol}`),
  search: (query) => api.get(`/stocks/search/${query}`),
};

// Watchlist API
export const watchlistAPI = {
  get: () => api.get('/watchlist'),
  add: (symbol) => api.post('/watchlist', { symbol }),
  remove: (symbol) => api.delete(`/watchlist/${symbol}`),
};

// Analysis API
export const analysisAPI = {
  getAnalysis: (symbol) => api.get(`/analysis/${symbol}`),
  getSentiment: (symbol) => api.get(`/analysis/sentiment/${symbol}`),
  getAIAnalysis: (symbol) => api.get(`/analysis/ai/${symbol}`),
};

// Market API
export const marketAPI = {
  getIndices: () => api.get('/market/indices'),
  getGainersLosers: () => api.get('/market/gainers-losers'),
  getHighVolume: () => api.get('/market/high-volume'),
  get52Week: () => api.get('/market/52week'),
  getOverview: () => api.get('/market/overview'),
};

// News API
export const newsAPI = {
  getAll: (params) => api.get('/news', { params }),
  getById: (id) => api.get(`/news/${id}`),
  getBySymbol: (symbol) => api.get('/news', { params: { symbol } }),
  getByCategory: (category) => api.get('/news', { params: { category } }),
};

// Screener API
export const screenerAPI = {
  screen: (filters) => api.get('/screener', { params: filters }),
  getPresets: () => api.get('/screener/presets'),
};

// Hot Stocks API (Platform USP)
export const hotStocksAPI = {
  getAll: (realtime = true) => api.get('/hot-stocks', { params: { realtime } }),
  getBySymbol: (symbol) => api.get(`/hot-stocks/${symbol}`),
};

// IPO API
export const ipoAPI = {
  getAll: () => api.get('/ipo'),
  getBySymbol: (symbol) => api.get(`/ipo/${symbol}`),
  getGMP: (symbol) => api.get(`/ipo/gmp/${symbol}`),
};

// Quarterly Results API
export const quarterlyResultsAPI = {
  getAll: () => api.get('/quarterly-results'),
  getByDate: (date) => api.get(`/quarterly-results/${date}`),
};

export default api;

