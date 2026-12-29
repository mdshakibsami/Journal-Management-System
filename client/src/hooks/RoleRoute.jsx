import { Navigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import Loader from "../components/Shared/Loader";

export default function RoleRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard/articles" replace />;
  }

  return children;
}
