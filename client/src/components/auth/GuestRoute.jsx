import { Navigate } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";

const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default GuestRoute;
