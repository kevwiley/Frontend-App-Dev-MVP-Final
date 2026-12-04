
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, hasRole, loading } = useAuth();

  //wait for authentication status to load
  if (loading) {
    return <p>Loading...</p>;
  }

  //redirect logged-out visitors to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  //prevent regular users  accessing admin pages
  if (requireAdmin && !hasRole("admin")) {
    return <Navigate to="/" replace />;
  }

  //allow access if all checks pass
  return children;
}

export default ProtectedRoute;
