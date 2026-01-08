/**
 * Dashboard Page
 * Role-based dashboard that displays relevant content based on user role
 */

import { useAuth } from "../../context/AuthContext";
import { ROLES } from "../../utils/constants";
import AuthorDashboard from "./AuthorDashboard";
import ReviewerDashboard from "./ReviewerDashboard";
import EditorDashboard from "./EditorDashboard";
import AdminDashboard from "./AdminDashboard";

/**
 * DashboardPage Component
 * Renders appropriate dashboard based on user role
 */
const DashboardPage = () => {
  const { user } = useAuth();

  // Render dashboard based on user role
  const renderDashboard = () => {
    switch (user?.role) {
      case ROLES.ADMIN:
        return <AdminDashboard />;
      case ROLES.EDITOR:
        return <EditorDashboard />;
      case ROLES.REVIEWER:
        return <ReviewerDashboard />;
      case ROLES.AUTHOR:
      default:
        return <AuthorDashboard />;
    }
  };

  return (
    <div>
      {/* Welcome Section */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(" ")[0]}!
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your account today.
        </p>
      </div>

      {/* Role-specific Dashboard */}
      {renderDashboard()}
    </div>
  );
};

export default DashboardPage;
