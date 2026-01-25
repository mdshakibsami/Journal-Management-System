import { createBrowserRouter } from "react-router";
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
import DashboardHome from "../pages/Dashboard/DashboardHome";
import Analytics from "../pages/Dashboard/Analytics";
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
import Publications from "../pages/Dashboard/Publications";
import AcceptedArticles from "../pages/Dashboard/AcceptedArticles";
import AcceptedArticleDetailsPage from "../pages/Dashboard/AcceptedArticleDetailsPage";
import ProfileContainer from "../features/profile/ProfileContainer";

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
        Component: Profile,
      },
      {
        path: "profile/verify-new-email",
        Component: VerifyNewEmail,
      },
      {
        path: "dashboard",
        Component: DashboardLayout,
        children: [
          {
            index: true,
            Component: DashboardHome,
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
            path: "publications",
            Component: Publications,
          },
        ],
      },
      {
        path: "*",
        // Component: NotFound,
      },
    ],
  },
]);
