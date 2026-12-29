import { Outlet, useLocation } from "react-router";
import HomeFooter from "../components/Home/HomeFooter";
import Navbar from "../components/Home/Navbar";

export default function RootLayout() {
  const location = useLocation();
  const isDashboard = location.pathname.includes("dashboard");
  const isAuth = location.pathname.includes("auth");

  return (
    <div className="min-h-screen bg-paper">
      {!isDashboard && !isAuth && <Navbar />}
      <Outlet />
      {!isDashboard &&  !isAuth && <HomeFooter />}
    </div>
  );
}
