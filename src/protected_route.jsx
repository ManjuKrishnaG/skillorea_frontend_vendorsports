import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./hooks/authController";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }
  if (!user) {
    return <Navigate to="/vendor/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
