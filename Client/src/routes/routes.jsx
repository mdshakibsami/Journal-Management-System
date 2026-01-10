import { createBrowserRouter } from "react-router";
import RootLayout from "../layouts/RootLayout";
import AuthLayout from "../layouts/AuthLayout";
import Register from "../pages/RegisterPage";
import LoginPage from "../pages/LoginPage";
import ForgetPassword from "../features/auth/ForgetPassword/ForgetPassword";
import ForgetPasswordPin from "../features/auth/ForgetPassword/ForgetPasswordPin";
import HomePage from "../pages/HomePage";
import Profile from "../pages/Profile";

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
        ],
      },
      {
        path: "profile",
        Component: Profile,
      },

      // ...existing code...
      {
        path: "*",
        // Component: NotFound,
      },
    ],
  },
]);
