/**
 * ProtectedRoute Component
 * Protects routes that require authentication and/or specific roles
 */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PageLoader } from "../common";
import { ROUTES } from "../../utils/constants";

/**
 * ProtectedRoute Component
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @param {string|string[]} props.allowedRoles - Allowed roles (optional)
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, hasRole } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication
  if (isLoading) {
    return <PageLoader message="Checking authentication..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />
    );
  }

  // Check role-based access if roles specified
  if (allowedRoles && !hasRole(allowedRoles)) {
    // Redirect to dashboard if user doesn't have required role
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  // Render children if authenticated and authorized
  return children;
};

export default ProtectedRoute;
