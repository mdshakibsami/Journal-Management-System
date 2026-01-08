/**
 * Pages Index
 * Central export for all pages
 */

// Auth pages
export { LoginPage, RegisterPage } from "./auth";

// Dashboard pages
export {
  DashboardPage,
  AuthorDashboard,
  ReviewerDashboard,
  EditorDashboard,
  AdminDashboard,
} from "./dashboard";

// Public pages
export {
  HomePage,
  JournalsPage,
  ArticlesPage,
  ArchivePage,
  SearchPage,
  NotFoundPage,
} from "./public";

// Article pages
export {
  SubmitArticlePage,
  MySubmissionsPage,
  ArticleDetailsPage,
} from "./articles";

// Profile pages
export { ProfilePage, SettingsPage } from "./profile";

// Reviewer pages
export { ReviewAssignmentsPage, SubmitReviewPage } from "./reviewer";

// Editor pages
export { ManageArticlesPage } from "./editor";

// Admin pages
export { UserManagementPage } from "./admin";
