import axios from 'axios';

// Create custom axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // default backend port
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach token if it exists in local storage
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

// Response Interceptor: Handle global errors, token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // If unauthorized or token expired, log out user
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn('Authentication token expired or invalid. Logging out.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Optional: redirect to login if we are in browser
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    // Return custom error message if available
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';
    const customError = new Error(message);
    customError.status = error.response?.status;
    customError.data = error.response?.data;
    
    return Promise.reject(customError);
  }
);

export default api;
