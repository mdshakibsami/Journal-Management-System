import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import RootLayout from "../layouts/RootLayout";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import PrivateRoute from "../hooks/PrivateRoute";
import RoleRoute from "../hooks/RoleRoute";
import NotFound from "../components/NotFound";
import RouteFallback from "../components/Shared/RouteFallback";
import {
  ADMIN_ROLES,
  EDITOR_OR_ADMIN_ROLES,
  REVIEWER_ROLES,
} from "../constants/roles";

const Register = lazy(() => import("../pages/RegisterPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const ForgetPassword = lazy(
  () => import("../features/auth/ForgetPassword/ForgetPassword"),
);
const ForgetPasswordPin = lazy(
  () => import("../features/auth/ForgetPassword/ForgetPasswordPin"),
);
const HomePage = lazy(() => import("../pages/HomePage"));
const Profile = lazy(() => import("../pages/Profile"));
const VerifySuccess = lazy(() => import("../components/Verify/VerifySuccess"));
const VerifyNewEmail = lazy(() => import("../features/profile/VerifyNewEmail"));
const Articles = lazy(() => import("../pages/Dashboard/Articles"));
const MyArticleDetailsPage = lazy(
  () => import("../pages/Dashboard/MyArticleDetailsPage"),
);
const AllArticles = lazy(() => import("../pages/Dashboard/AllArticles"));
const AllArticleDetailsPage = lazy(
  () => import("../pages/Dashboard/AllArticleDetailsPage"),
);
const Reviews = lazy(() => import("../pages/Dashboard/Reviews"));
const ReviewArticles = lazy(() => import("../pages/Dashboard/ReviewArticles"));
const ReviewArticleDetails = lazy(
  () => import("../pages/Dashboard/ReviewArticleDetails"),
);
const RoleRequests = lazy(() => import("../pages/Dashboard/RoleRequests"));
const Users = lazy(() => import("../pages/Dashboard/Users"));
const Issues = lazy(() => import("../pages/Dashboard/Issues"));
const AcceptedArticles = lazy(
  () => import("../pages/Dashboard/AcceptedArticles"),
);
const AcceptedArticleDetailsPage = lazy(
  () => import("../pages/Dashboard/AcceptedArticleDetailsPage"),
);
const Settings = lazy(() => import("../pages/Dashboard/Settings"));
const CallForPaperManager = lazy(
  () => import("../pages/Dashboard/CallForPaperManager"),
);
const ProfileContainer = lazy(
  () => import("../features/profile/ProfileContainer"),
);
const AboutJournal = lazy(() => import("../pages/AboutJournal"));
const CurrentIssue = lazy(() => import("../pages/CurrentIssue"));
const Archives = lazy(() => import("../pages/Archives"));
const IssueArticles = lazy(() => import("../pages/IssueArticles"));
const PublishedArticleDetail = lazy(
  () => import("../pages/PublishedArticleDetail"),
);
const Contact = lazy(() => import("../pages/Contact"));
const CallForPaper = lazy(() => import("../pages/CallForPaper"));

const page = (element) => (
  <Suspense fallback={<RouteFallback />}>{element}</Suspense>
);

const withRole = (allowedRoles, element) => (
  <RoleRoute allowedRoles={allowedRoles}>{element}</RoleRoute>
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, element: page(<HomePage />) },
      {
        path: "auth",
        Component: AuthLayout,
        children: [
          { path: "register", element: page(<Register />) },
          { path: "login", element: page(<LoginPage />) },
          { path: "forget-password", element: page(<ForgetPassword />) },
          {
            path: "forget-password-pin",
            element: page(<ForgetPasswordPin />),
          },
          { path: "verify-success", element: page(<VerifySuccess />) },
        ],
      },
      {
        path: "profile",
        element: <PrivateRoute>{page(<Profile />)}</PrivateRoute>,
      },
      {
        path: "profile/verify-new-email",
        element: <PrivateRoute>{page(<VerifyNewEmail />)}</PrivateRoute>,
      },
      { path: "about-journal", element: page(<AboutJournal />) },
      { path: "call-for-paper", element: page(<CallForPaper />) },
      { path: "current-issue", element: page(<CurrentIssue />) },
      { path: "archives", element: page(<Archives />) },
      { path: "archives/:volume/:number", element: page(<IssueArticles />) },
      {
        path: "archives/:volume/:number/:articleId",
        element: page(<PublishedArticleDetail />),
      },
      { path: "contact", element: page(<Contact />) },
      {
        path: "dashboard",
        element: (
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        ),
        children: [
          { index: true, element: <Navigate to="articles" replace /> },
          { path: "profile", element: page(<ProfileContainer />) },
          { path: "articles", element: page(<Articles />) },
          { path: "articles/:id", element: page(<MyArticleDetailsPage />) },
          {
            path: "all-articles",
            element: withRole(EDITOR_OR_ADMIN_ROLES, page(<AllArticles />)),
          },
          {
            path: "all-articles/:id",
            element: withRole(EDITOR_OR_ADMIN_ROLES, page(<AllArticleDetailsPage />)),
          },
          {
            path: "accepted-articles",
            element: withRole(ADMIN_ROLES, page(<AcceptedArticles />)),
          },
          {
            path: "accepted-articles/:id",
            element: withRole(ADMIN_ROLES, page(<AcceptedArticleDetailsPage />)),
          },
          {
            path: "reviews",
            element: withRole(EDITOR_OR_ADMIN_ROLES, page(<Reviews />)),
          },
          {
            path: "review-articles",
            element: withRole(REVIEWER_ROLES, page(<ReviewArticles />)),
          },
          {
            path: "review-article-details/:id",
            element: withRole(REVIEWER_ROLES, page(<ReviewArticleDetails />)),
          },
          {
            path: "role-requests",
            element: withRole(ADMIN_ROLES, page(<RoleRequests />)),
          },
          { path: "users", element: withRole(ADMIN_ROLES, page(<Users />)) },
          { path: "issues", element: withRole(ADMIN_ROLES, page(<Issues />)) },
          { path: "settings", element: withRole(ADMIN_ROLES, page(<Settings />)) },
          {
            path: "call-for-paper",
            element: withRole(ADMIN_ROLES, page(<CallForPaperManager />)),
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
