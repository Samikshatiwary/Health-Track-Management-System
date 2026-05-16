import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { loginUser, registerUser, getCurrentUser, logoutUser } from '@/api/auth.api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: true }),
      
      setToken: (token) => {
        localStorage.setItem('token', token);
        set({ token, isAuthenticated: true });
      },

      // Register
      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await registerUser(userData);
          const { token, primaryProfileId, ...user } = response.data;

          localStorage.setItem('token', token);
          if (primaryProfileId) {
            localStorage.setItem('activeProfileId', primaryProfileId);
          }
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          toast.success('Registration successful! Welcome to HealthTrack.');
          return response;
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Registration failed'
          });
          throw error;
        }
      },

      // Login
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await loginUser(credentials);
          const { token, ...user } = response.data;
          
          localStorage.setItem('token', token);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          
          toast.success(`Welcome back, ${user.name}!`);
          return response;
        } catch (error) {
          set({ 
            isLoading: false, 
            error: error.response?.data?.message || 'Login failed' 
          });
          throw error;
        }
      },

      // Get Current User
      fetchCurrentUser: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          set({ isAuthenticated: false, user: null });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await getCurrentUser();
          set({
            user: response.data,
            isAuthenticated: true,
            isLoading: false,
          });
          return response;
        } catch (error) {
          set({ 
            isLoading: false, 
            isAuthenticated: false,
            user: null,
            token: null,
          });
          localStorage.removeItem('token');
          throw error;
        }
      },

      // Update User Profile
      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } });
      },

      // Logout
      logout: () => {
        logoutUser();
        localStorage.removeItem('activeProfileId');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
        toast.success('Logged out successfully');
      },

      // Clear Error
      clearError: () => set({ error: null }),

      // Check if user is authenticated
      checkAuth: () => {
        const token = localStorage.getItem('token');
        if (token && !get().isAuthenticated) {
          get().fetchCurrentUser();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      // After rehydrating from localStorage, never trust a persisted
      // `isAuthenticated: true` if there is no token. Otherwise the route
      // guards bounce /login ↔ /dashboard on every load (the "blinking" loop).
      onRehydrateStorage: () => (state) => {
        if (state && !localStorage.getItem('token')) {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      },
    }
  )
);

export default useAuthStore;