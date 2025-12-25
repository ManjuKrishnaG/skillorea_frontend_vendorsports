import { Navigate } from "react-router-dom"
import { useAuth } from "./hooks/authController"

const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();
    
    // if (loading) {
    //   return <div className="loading-container">Loading...</div>;
    // }
    
    if (user) {
      return <Navigate to="/dashboard" replace />;
    }
    
    return children;    
  };

  export default PublicRoute;