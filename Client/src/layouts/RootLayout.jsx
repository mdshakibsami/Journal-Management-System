import { Outlet } from "react-router";
import HomeFooter from "../components/Home/HomeFooter";
import Navbar from "../components/Home/Navbar";

export default function RootLayout() {
  return (
    <div>
      <Navbar />
      <Outlet />
      <HomeFooter />
    </div>
  );
}
