/**
 * Main App Component
 *
 * This is the root component that sets up:
 * - React Router for navigation
 * - Authentication context provider
 * - Toast notifications
 * - Protected and public routes
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Context Providers
import { AuthProvider } from "./context/AuthContext";

// Layout Components
import { MainLayout, AuthLayout, PublicLayout } from "./components/layout";

// Auth Components
import { ProtectedRoute, PublicRoute } from "./components/auth";

// Constants
import { ROUTES, ROLES } from "./utils/constants";

// Page Imports
import {
  // Auth Pages
  LoginPage,
  RegisterPage,

  // Dashboard Pages
  DashboardPage,

  // Public Pages
  HomePage,
  JournalsPage,
  ArticlesPage,
  ArchivePage,
  SearchPage,
  NotFoundPage,

  // Article Pages
  SubmitArticlePage,
  MySubmissionsPage,
  ArticleDetailsPage,

  // Profile Pages
  ProfilePage,
  SettingsPage,

  // Reviewer Pages
  ReviewAssignmentsPage,
  SubmitReviewPage,

  // Editor Pages
  ManageArticlesPage,

  // Admin Pages
  UserManagementPage,
} from "./pages";

/**
 * App Component
 * Sets up routing and global providers
 */
function App() {
  return (
    // Authentication Provider - wraps entire app
    <AuthProvider>
      {/* React Router */}
      <Router>
        <Routes>
          {/* ==================== */}
          {/* PUBLIC ROUTES */}
          {/* ==================== */}

          {/* Home Page */}
          <Route
            path={ROUTES.HOME}
            element={
              <PublicLayout>
                <HomePage />
              </PublicLayout>
            }
          />

          {/* Journals List */}
          <Route
            path={ROUTES.JOURNALS}
            element={
              <PublicLayout>
                <JournalsPage />
              </PublicLayout>
            }
          />

          {/* Articles List */}
          <Route
            path={ROUTES.ARTICLES}
            element={
              <PublicLayout>
                <ArticlesPage />
              </PublicLayout>
            }
          />

          {/* Article Details */}
          <Route
            path={`${ROUTES.ARTICLES}/:id`}
            element={
              <PublicLayout>
                <ArticleDetailsPage />
              </PublicLayout>
            }
          />

          {/* Archive */}
          <Route
            path={ROUTES.ARCHIVE}
            element={
              <PublicLayout>
                <ArchivePage />
              </PublicLayout>
            }
          />

          {/* Search */}
          <Route
            path={ROUTES.SEARCH}
            element={
              <PublicLayout>
                <SearchPage />
              </PublicLayout>
            }
          />

          {/* ==================== */}
          {/* AUTH ROUTES */}
          {/* (Redirect to dashboard if logged in) */}
          {/* ==================== */}

          {/* Login */}
          <Route
            path={ROUTES.LOGIN}
            element={
              <PublicRoute>
                <AuthLayout>
                  <LoginPage />
                </AuthLayout>
              </PublicRoute>
            }
          />

          {/* Register */}
          <Route
            path={ROUTES.REGISTER}
            element={
              <PublicRoute>
                <AuthLayout>
                  <RegisterPage />
                </AuthLayout>
              </PublicRoute>
            }
          />

          {/* ==================== */}
          {/* PROTECTED ROUTES */}
          {/* (Require authentication) */}
          {/* ==================== */}

          {/* Dashboard - Role-based view */}
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <DashboardPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Profile */}
          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ProfilePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Settings */}
          <Route
            path={ROUTES.SETTINGS}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <SettingsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* ==================== */}
          {/* AUTHOR ROUTES */}
          {/* ==================== */}

          {/* Submit Article */}
          <Route
            path={ROUTES.SUBMIT_ARTICLE}
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUTHOR, ROLES.ADMIN]}>
                <MainLayout>
                  <SubmitArticlePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* My Submissions */}
          <Route
            path={ROUTES.MY_SUBMISSIONS}
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUTHOR, ROLES.ADMIN]}>
                <MainLayout>
                  <MySubmissionsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* View Submission Details */}
          <Route
            path={`${ROUTES.MY_SUBMISSIONS}/:id`}
            element={
              <ProtectedRoute allowedRoles={[ROLES.AUTHOR, ROLES.ADMIN]}>
                <MainLayout>
                  <ArticleDetailsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* ==================== */}
          {/* REVIEWER ROUTES */}
          {/* ==================== */}

          {/* Review Assignments */}
          <Route
            path={ROUTES.REVIEW_ASSIGNMENTS}
            element={
              <ProtectedRoute
                allowedRoles={[ROLES.REVIEWER, ROLES.EDITOR, ROLES.ADMIN]}
              >
                <MainLayout>
                  <ReviewAssignmentsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Submit Review */}
          <Route
            path={`${ROUTES.REVIEW_ASSIGNMENTS}/:id`}
            element={
              <ProtectedRoute
                allowedRoles={[ROLES.REVIEWER, ROLES.EDITOR, ROLES.ADMIN]}
              >
                <MainLayout>
                  <SubmitReviewPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* ==================== */}
          {/* EDITOR ROUTES */}
          {/* ==================== */}

          {/* Manage Articles */}
          <Route
            path={ROUTES.MANAGE_ARTICLES}
            element={
              <ProtectedRoute allowedRoles={[ROLES.EDITOR, ROLES.ADMIN]}>
                <MainLayout>
                  <ManageArticlesPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Article Management Details */}
          <Route
            path={`${ROUTES.MANAGE_ARTICLES}/:id`}
            element={
              <ProtectedRoute allowedRoles={[ROLES.EDITOR, ROLES.ADMIN]}>
                <MainLayout>
                  <ArticleDetailsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* ==================== */}
          {/* ADMIN ROUTES */}
          {/* ==================== */}

          {/* User Management */}
          <Route
            path={ROUTES.MANAGE_USERS}
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <MainLayout>
                  <UserManagementPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* ==================== */}
          {/* 404 NOT FOUND */}
          {/* ==================== */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <NotFoundPage />
              </PublicLayout>
            }
          />
        </Routes>
      </Router>

      {/* Toast Notifications Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          // Default options for all toasts
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          // Specific styles for different toast types
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10B981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#EF4444",
              secondary: "#fff",
            },
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
