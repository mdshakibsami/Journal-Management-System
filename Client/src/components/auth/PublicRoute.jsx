/**
 * PublicRoute Component
 * Redirects authenticated users away from public-only pages (login, register)
 */

import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PageLoader } from "../common";
import { ROUTES } from "../../utils/constants";

/**
 * PublicRoute Component
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication
  if (isLoading) {
    return <PageLoader />;
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    // Redirect to where they came from, or dashboard
    const from = location.state?.from || ROUTES.DASHBOARD;
    return <Navigate to={from} replace />;
  }

  // Render children if not authenticated
  return children;
};

export default PublicRoute;
