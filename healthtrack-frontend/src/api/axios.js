import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_URL,
  //headers: {
    //'Content-Type': 'application/json',
 // },
  timeout: 10000, 
});

// Routes for which the active profile must NOT be auto-attached.
// These either operate on the user/profile record itself or are unauthenticated.
const PROFILE_AGNOSTIC_PREFIXES = ['/auth', '/profiles'];

// Request interceptor — attach JWT and active profile id to every API call.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const activeProfileId = localStorage.getItem('activeProfileId');
    const skipProfile = PROFILE_AGNOSTIC_PREFIXES.some((prefix) =>
      (config.url || '').startsWith(prefix)
    );
    if (activeProfileId && !skipProfile) {
      config.headers['X-Profile-Id'] = activeProfileId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors globally
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    
    if (error.response) {
      
      const { status, data } = error.response;

      switch (status) {
        case 401: {
          // Unauthorized — wipe ALL persisted auth/profile state, not just the
          // token. Leaving the persisted `isAuthenticated: true` behind makes
          // PublicRoute bounce /login → /dashboard, which 401s again and
          // hard-reloads back to /login: an infinite redirect loop.
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('auth-storage');
          localStorage.removeItem('profile-storage');
          localStorage.removeItem('activeProfileId');

          // Only redirect (and toast) if we're not already on an auth page,
          // so a 401 from a login attempt doesn't reload the loop.
          const onAuthPage = ['/login', '/register'].includes(
            window.location.pathname
          );
          if (!onAuthPage) {
            toast.error('Session expired. Please login again.');
            window.location.replace('/login');
          }
          break;
        }

        case 403:
          toast.error('You do not have permission to perform this action.');
          break;

        case 404:
          toast.error('Resource not found.');
          break;

        case 422:
          // Validation error
          if (data.errors && Array.isArray(data.errors)) {
            data.errors.forEach((err) => {
              toast.error(err.msg || err.message);
            });
          } else {
            toast.error(data.message || 'Validation error occurred.');
          }
          break;

        case 500:
          toast.error('Server error. Please try again later.');
          break;

        default:
          toast.error(data.message || 'An error occurred. Please try again.');
      }
    } else if (error.request) {
      // Request made but no response received
      toast.error('Network error. Please check your internet connection.');
    } else {
      // Something else happened
      toast.error('An unexpected error occurred.');
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;