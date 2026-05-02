import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layouts/RootLayout";
import AuthLayout from "../layouts/AuthLayout";
import Register from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import ForgetPassword from "../features/auth/ForgetPassword/ForgetPassword";
import ForgetPasswordPin from "../features/auth/ForgetPassword/ForgetPasswordPin";
import HomePage from "../pages/HomePage";
import Profile from "../pages/Profile";
import VerifySuccess from "../components/Verify/VerifySuccess";
import VerifyNewEmail from "../features/profile/VerifyNewEmail";
import DashboardLayout from "../layouts/DashboardLayout";
import Articles from "../pages/Dashboard/Articles";
import MyArticleDetailsPage from "../pages/Dashboard/MyArticleDetailsPage";
import AllArticles from "../pages/Dashboard/AllArticles";
import AllArticleDetailsPage from "../pages/Dashboard/AllArticleDetailsPage";
import Reviews from "../pages/Dashboard/Reviews";
import ReviewArticles from "../pages/Dashboard/ReviewArticles";
import ReviewArticleDetails from "../pages/Dashboard/ReviewArticleDetails";
import RoleRequests from "../pages/Dashboard/RoleRequests";
import Users from "../pages/Dashboard/Users";
import Issues from "../pages/Dashboard/Issues";
import AcceptedArticles from "../pages/Dashboard/AcceptedArticles";
import AcceptedArticleDetailsPage from "../pages/Dashboard/AcceptedArticleDetailsPage";
import Settings from "../pages/Dashboard/Settings";
import CallForPaperManager from "../pages/Dashboard/CallForPaperManager";
import ProfileContainer from "../features/profile/ProfileContainer";
import PrivateRoute from "../hooks/PrivateRoute";
import NotFound from "../components/NotFound";
// Public pages
import AboutJournal from "../pages/AboutJournal";
import CurrentIssue from "../pages/CurrentIssue";
import Archives from "../pages/Archives";
import IssueArticles from "../pages/IssueArticles";
import PublishedArticleDetail from "../pages/PublishedArticleDetail";
import Contact from "../pages/Contact";
import CallForPaper from "../pages/CallForPaper";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: HomePage,
      },
      {
        path: "auth",
        Component: AuthLayout,
        children: [
          {
            path: "register",
            Component: Register,
          },
          {
            path: "login",
            Component: LoginPage,
          },
          {
            path: "forget-password",
            Component: ForgetPassword,
          },
          {
            path: "forget-password-pin",
            Component: ForgetPasswordPin,
          },
          {
            path: "verify-success",
            Component: VerifySuccess,
          },
        ],
      },
      {
        path: "profile",
        element: (
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        ),
      },
      {
        path: "profile/verify-new-email",
        element: (
          <PrivateRoute>
            <VerifyNewEmail />
          </PrivateRoute>
        ),
      },
      // Public pages
      {
        path: "about-journal",
        Component: AboutJournal,
      },
      {
        path: "call-for-paper",
        Component: CallForPaper,
      },
      {
        path: "current-issue",
        Component: CurrentIssue,
      },
      {
        path: "archives",
        Component: Archives,
      },
      {
        path: "archives/:volume/:number",
        Component: IssueArticles,
      },
      {
        path: "archives/:volume/:number/:articleId",
        Component: PublishedArticleDetail,
      },
      {
        path: "contact",
        Component: Contact,
      },
      {
        path: "dashboard",
        element: (
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        ),
        children: [
          {
            index: true,
            Component: MyArticleDetailsPage,
          },
          {
            path: "Profile",
            Component: ProfileContainer,
          },
          {
            path: "articles",
            Component: Articles,
          },
          {
            path: "articles/:id",
            Component: MyArticleDetailsPage,
          },
          {
            path: "all-articles",
            Component: AllArticles,
          },
          {
            path: "all-articles/:id",
            Component: AllArticleDetailsPage,
          },
          {
            path: "accepted-articles",
            Component: AcceptedArticles,
          },
          {
            path: "accepted-articles/:id",
            Component: AcceptedArticleDetailsPage,
          },
          {
            path: "reviews",
            Component: Reviews,
          },
          {
            path: "review-articles",
            Component: ReviewArticles,
          },
          {
            path: "review-article-details/:id",
            Component: ReviewArticleDetails,
          },
          {
            path: "role-requests",
            Component: RoleRequests,
          },
          {
            path: "users",
            Component: Users,
          },
          {
            path: "issues",
            Component: Issues,
          },
          {
            path: "settings",
            Component: Settings,
          },
          {
            path: "call-for-paper",
            Component: CallForPaperManager,
          },
        ],
      },
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);
