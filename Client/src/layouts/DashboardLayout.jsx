import React, { useState, useMemo } from "react";
import { Outlet, Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ENV } from "../utils/env";
import {
  FaBars,
  FaTimes,
  FaChartLine,
  FaFileAlt,
  FaUsers,
  FaNewspaper,
  FaBook,
} from "react-icons/fa";
import { MdDashboard, MdArticle } from "react-icons/md";

export default function DashboardLayout() {
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const avatarUrl = useMemo(() => {
    const image = user?.profileImage;
    if (!image) return null;
    if (/^https?:\/\//i.test(image)) return image;

    const backendUrl = ENV?.BACKEND_URL || "";
    const normalized = image.replace(/^\//, "");
    const base = backendUrl.replace(/\/$/, "");

    return `${base}/${normalized}`;
  }, [user?.profileImage]);

  const menuItems = [
    { name: "Dashboard", icon: MdDashboard, path: "/dashboard" },
    { name: "Analytics", icon: FaChartLine, path: "/dashboard/analytics" },
    { name: "My Articles", icon: MdArticle, path: "/dashboard/articles" },
    { name: "Reviews", icon: FaFileAlt, path: "/dashboard/reviews" },
    { name: "Users", icon: FaUsers, path: "/dashboard/users" },
    { name: "Issues", icon: FaBook, path: "/dashboard/issues" },
    {
      name: "Publications",
      icon: FaNewspaper,
      path: "/dashboard/publications",
    },
  ];

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 shadow-sm fixed top-0 left-0 right-0 z-50">
        <div className="h-full flex justify-between items-center px-6">
          {/* Left: Logo */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition"
            >
              {isMobileMenuOpen ? (
                <FaTimes className="w-5 h-5" />
              ) : (
                <FaBars className="w-5 h-5" />
              )}
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">J</span>
              </div>
              <span className="text-lg font-bold text-gray-900">JMS</span>
            </Link>
          </div>

          {/* Right: User Profile */}
          <Link
            to="/profile"
            className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 bg-green-600 flex items-center justify-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user?.name || "Profile"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white text-xs font-semibold">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </span>
              )}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-gray-900">
              {user?.name || "User"}
            </span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:static inset-y-16 left-0 z-40 w-64 bg-white border-r border-gray-200 overflow-y-auto transition-transform duration-300 ease-in-out`}
        >
          <nav className="py-6 px-4 space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-green-50 text-green-700"
                      : "text-gray-700 hover:bg-gray-50"
                  }`
                }
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden top-16"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        {/* Content */}
        <main className="flex-1 overflow-auto bg-gray-50 w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
