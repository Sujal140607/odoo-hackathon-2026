import axios from "axios";
import toast from "react-hot-toast";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

// ----------------------------------------
// Request Interceptor
// ----------------------------------------
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ----------------------------------------
// Response Interceptor
// ----------------------------------------
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // ----------------------------------------
    // No Response (Network Error)
    // ----------------------------------------
    if (!error.response) {
      toast.error("Network error. Please check your connection.");
      return Promise.reject({
        message: "Network error. Please check your connection.",
        isNetworkError: true,
      });
    }

    const { status, data } = error.response;

    // ----------------------------------------
    // 401 Unauthorized
    // ----------------------------------------
    if (status === 401) {
      localStorage.removeItem("token");

      const currentPath = window.location.pathname;
      if (currentPath !== "/login" && currentPath !== "/register") {
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
      }
    }

    // ----------------------------------------
    // 403 Forbidden
    // ----------------------------------------
    if (status === 403) {
      toast.error("You do not have permission to perform this action.");
    }

    // ----------------------------------------
    // 404 Not Found
    // ----------------------------------------
    if (status === 404) {
      toast.error(data?.message || "Resource not found.");
    }

    // ----------------------------------------
    // 422 Validation Error
    // ----------------------------------------
    if (status === 422) {
      const errors = data?.errors;
      if (errors && Array.isArray(errors)) {
        errors.forEach((err) => toast.error(err.message));
      } else {
        toast.error(data?.message || "Validation failed.");
      }
    }

    // ----------------------------------------
    // 429 Rate Limit
    // ----------------------------------------
    if (status === 429) {
      toast.error("Too many requests. Please try again later.");
    }

    // ----------------------------------------
    // 500 Server Error
    // ----------------------------------------
    if (status >= 500) {
      toast.error("Server error. Please try again later.");
    }

    // ----------------------------------------
    // Timeout Error
    // ----------------------------------------
    if (error.code === "ECONNABORTED") {
      toast.error("Request timeout. Please try again.");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
