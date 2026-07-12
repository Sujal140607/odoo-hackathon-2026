import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import authService from "../services/authService";
import useAuthStore from "../stores/useAuthStore";

/**
 * useLogin Hook
 * Handles user login with TanStack Query mutation
 */
export const useLogin = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();

  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      const { user, token } = data;
      setUser(user);
      setToken(token);
      toast.success(`Welcome back, ${user.fullName}!`);
      navigate("/dashboard");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Login failed. Please try again.";
      toast.error(message);
    },
  });

  return {
    login: mutation.mutate,
    isLoading: mutation.isPending,
    error: mutation.error,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};

/**
 * useRegister Hook
 * Handles user registration with TanStack Query mutation
 */
export const useRegister = () => {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuthStore();

  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      const { user, token } = data;
      setUser(user);
      setToken(token);
      toast.success("Account created successfully!");
      navigate("/dashboard");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      toast.error(message);
    },
  });

  return {
    register: mutation.mutate,
    isLoading: mutation.isPending,
    error: mutation.error,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};

/**
 * useLogout Hook
 * Handles user logout with TanStack Query mutation
 */
export const useLogout = () => {
  const queryClient = useQueryClient();
  const { clearUser } = useAuthStore();

  const mutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      toast.success("Logged out successfully");
      window.location.href = "/login";
    },
    onError: () => {
      clearUser();
      queryClient.clear();
      window.location.href = "/login";
    },
  });

  return {
    logout: mutation.mutate,
    isLoading: mutation.isPending,
  };
};

/**
 * useCurrentUser Hook
 * Fetches current user profile with TanStack Query
 */
export const useCurrentUser = () => {
  const token = useAuthStore((state) => state.token);
  const { setUser } = useAuthStore();

  const query = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const user = await authService.getCurrentUser();
      setUser(user);
      return user;
    },
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return {
    user: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
