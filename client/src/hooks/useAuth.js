import { useQuery } from "@tanstack/react-query";
import useAuthStore from "../stores/useAuthStore";
import { authAPI } from "../api/endpoints/auth";

export const useAuth = () => {
  const { user, setUser, logout } = useAuthStore();

  const { isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const response = await authAPI.getMe();
      setUser(response.data.data);
      return response.data.data;
    },
    enabled: !!localStorage.getItem("token"),
    retry: false,
  });

  return { user, isLoading, logout };
};
