import axiosInstance from "../api/axios";

/**
 * Auth Service
 * Handles all authentication-related API calls
 */

const authService = {
  /**
   * Register a new user
   * @param {Object} data - { fullName, email, password, role }
   * @returns {Promise<{user: User, token: string}>}
   */
  register: async (data) => {
    const response = await axiosInstance.post("/auth/register", data);
    return response.data.data;
  },

  /**
   * Login user
   * @param {Object} data - { email, password }
   * @returns {Promise<{user: User, token: string}>}
   */
  login: async (data) => {
    const response = await axiosInstance.post("/auth/login", data);
    return response.data.data;
  },

  /**
   * Logout user
   * @returns {Promise<null>}
   */
  logout: async () => {
    await axiosInstance.post("/auth/logout");
    return null;
  },

  /**
   * Get current user profile
   * @returns {Promise<User>}
   */
  getCurrentUser: async () => {
    const response = await axiosInstance.get("/auth/me");
    return response.data.data;
  },
};

export default authService;
