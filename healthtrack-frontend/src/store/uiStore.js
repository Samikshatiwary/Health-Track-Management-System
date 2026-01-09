import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUIStore = create(
  persist(
    (set, get) => ({
      // Sidebar State
      isSidebarOpen: true,
      isSidebarCollapsed: false,

      // Modal States
      isModalOpen: false,
      modalType: null, 
      modalData: null,

      theme: 'light',

      // Loading Overlay
      isGlobalLoading: false,
      loadingMessage: '',
      alert: null, 

      // Search
      searchQuery: '',

      // Filter
      filters: {},

      // Pagination
      currentPage: 1,
      itemsPerPage: 10,

      toggleSidebar: () => {
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
      },

      setSidebarOpen: (isOpen) => {
        set({ isSidebarOpen: isOpen });
      },

      toggleSidebarCollapse: () => {
        set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }));
      },

      setSidebarCollapsed: (isCollapsed) => {
        set({ isSidebarCollapsed: isCollapsed });
      },

      openModal: (type, data = null) => {
        set({
          isModalOpen: true,
          modalType: type,
          modalData: data,
        });
      },

      closeModal: () => {
        set({
          isModalOpen: false,
          modalType: null,
          modalData: null,
        });
      },

      setModalData: (data) => {
        set({ modalData: data });
      },

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        }));
      },

      setTheme: (theme) => {
        set({ theme });
      },

      setGlobalLoading: (isLoading, message = '') => {
        set({
          isGlobalLoading: isLoading,
          loadingMessage: message,
        });
      },

      startLoading: (message = 'Loading...') => {
        set({
          isGlobalLoading: true,
          loadingMessage: message,
        });
      },

      stopLoading: () => {
        set({
          isGlobalLoading: false,
          loadingMessage: '',
        });
      },

      showAlert: (type, message) => {
        set({
          alert: { type, message },
        });

        setTimeout(() => {
          set({ alert: null });
        }, 5000);
      },

      clearAlert: () => {
        set({ alert: null });
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      clearSearch: () => {
        set({ searchQuery: '' });
      },

      setFilter: (key, value) => {
        set((state) => ({
          filters: {
            ...state.filters,
            [key]: value,
          },
        }));
      },

      clearFilter: (key) => {
        set((state) => {
          const { [key]: removed, ...rest } = state.filters;
          return { filters: rest };
        });
      },

      clearAllFilters: () => {
        set({ filters: {} });
      },
     
      setCurrentPage: (page) => {
        set({ currentPage: page });
      },

      setItemsPerPage: (items) => {
        set({ itemsPerPage: items, currentPage: 1 });
      },

      nextPage: () => {
        set((state) => ({ currentPage: state.currentPage + 1 }));
      },

      previousPage: () => {
        set((state) => ({
          currentPage: Math.max(1, state.currentPage - 1),
        }));
      },

      resetPagination: () => {
        set({ currentPage: 1 });
      },

      resetUIState: () => {
        set({
          isModalOpen: false,
          modalType: null,
          modalData: null,
          isGlobalLoading: false,
          loadingMessage: '',
          alert: null,
          searchQuery: '',
          filters: {},
          currentPage: 1,
        });
      },
    }),
    {
      name: 'ui-storage', // localStorage key
      partialize: (state) => ({
        theme: state.theme,
        isSidebarCollapsed: state.isSidebarCollapsed,
        itemsPerPage: state.itemsPerPage,
      }),
    }
  )
);

export default useUIStore;