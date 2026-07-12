import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";
import { FullPageSpinner } from "../form/Spinner";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, token, fetchCurrentUser, isLoading } = useAuthStore();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      if (token && !isAuthenticated) {
        await fetchCurrentUser();
      }
      setIsChecking(false);
    };

    verifyAuth();
  }, [token, isAuthenticated, fetchCurrentUser]);

  // Show loading while checking authentication
  if (isChecking || isLoading) {
    return <FullPageSpinner />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
