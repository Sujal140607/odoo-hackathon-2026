import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import authService from "../services/authService";

const useAuthStore = create(
  persist(
    (set, get) => ({
      // ----------------------------------------
      // State
      // ----------------------------------------
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      // ----------------------------------------
      // Simple Setters (used by pages after mutation)
      // ----------------------------------------
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => {
        set({ token });
        if (token) localStorage.setItem("token", token);
        else localStorage.removeItem("token");
      },

      // ----------------------------------------
      // Actions
      // ----------------------------------------

      /**
       * Login user and store credentials
       * @param {Object} credentials - { email, password }
       */
      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { user, token } = await authService.login(credentials);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem("token", token);
          return { user, token };
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Register new user and store credentials
       * @param {Object} data - { fullName, email, password, role }
       */
      register: async (data) => {
        set({ isLoading: true });
        try {
          const { user, token } = await authService.register(data);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem("token", token);
          return { user, token };
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Logout user and clear credentials
       */
      logout: async () => {
        set({ isLoading: true });
        try {
          await authService.logout();
        } catch {
          // Continue with logout even if API fails
        } finally {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          localStorage.removeItem("token");
        }
      },

      /**
       * Fetch current user profile
       */
      fetchCurrentUser: async () => {
        const { token } = get();
        if (!token) {
          set({ isAuthenticated: false, isLoading: false });
          return null;
        }

        set({ isLoading: true });
        try {
          const user = await authService.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          return user;
        } catch {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          localStorage.removeItem("token");
          return null;
        }
      },

      /**
       * Clear user data (without API call)
       */
      clearUser: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        localStorage.removeItem("token");
      },

      /**
       * Update user data
       * @param {Object} userData - Partial user object
       */
      updateUser: (userData) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...userData } });
        }
      },
    }),
    {
      name: "transitops-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist token and user
        token: state.token,
        user: state.user,
      }),
    }
  )
);

export default useAuthStore;
