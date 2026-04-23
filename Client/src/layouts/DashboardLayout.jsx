import React, { useState } from "react";
import { Outlet, Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaBars,
  FaTimes,
  FaFileAlt,
  FaFilePdf,
  FaUsers,
  FaNewspaper,
  FaBook,
  FaSignOutAlt,
  FaList,
  FaCog,
} from "react-icons/fa";
import { MdArticle } from "react-icons/md";
import { CgProfile } from "react-icons/cg";
import ConfirmModal from "../components/Shared/ConfirmModal";
import { useConfirm } from "../hooks/useModals";

export default function DashboardLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const handleLogout = async () => {
    showConfirm({
      title: "Logout?",
      message: "Are you sure you want to logout?",
      confirmText: "Yes, logout",
      confirmButtonColor: "bg-red-600 hover:bg-red-700",
      onConfirm: async () => {
        await logout();
        navigate("/auth/login");
      },
    });
  };

  console.log("Rendering DashboardLayout", user, isAuthenticated);

  const isAdmin = user?.role === "admin";
  const isEditor = user?.role === "editor";
  const isReviewer = user?.role === "reviewer";
  const isEditorOrAdmin = isAdmin || isEditor;

  const menuItems = [
    { name: "My Articles", icon: MdArticle, path: "/dashboard/articles" },
    { name: "Profile", icon: CgProfile, path: "/dashboard/profile" },
    // Editor and Admin only
    ...(isEditorOrAdmin
      ? [
          {
            name: "All Articles",
            icon: FaList,
            path: "/dashboard/all-articles",
          },
          {
            name: "Accepted Articles",
            icon: FaNewspaper,
            path: "/dashboard/accepted-articles",
          },
        ]
      : []),
    ...(isReviewer
      ? [
          {
            name: "Reviews",
            icon: FaFileAlt,
            path: "/dashboard/review-articles",
          },
        ]
      : []),

    // Admin only
    ...(isAdmin
      ? [
          {
            name: "Role Requests",
            icon: FaFileAlt,
            path: "/dashboard/role-requests",
          },
          { name: "Users", icon: FaUsers, path: "/dashboard/users" },

          { name: "Issues", icon: FaBook, path: "/dashboard/issues" },
          {
            name: "Call for Paper",
            icon: FaFilePdf,
            path: "/dashboard/call-for-paper",
          },
          { name: "Settings", icon: FaCog, path: "/dashboard/settings" },
        ]
      : []),
  ];

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 shadow-sm fixed top-0 left-0 right-0 z-50">
        <div className="h-full flex justify-between items-center pl-2 pr-6">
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
              <div className="flex w-20 h-10 items-center justify-center">
                <img
                  className="object-contain max-h-10"
                  src="../../JMS_Logo.png"
                  alt="JMS logo"
                />
              </div>
              <span className="text-lg font-bold text-gray-900">
                Journal of Nazrul University
              </span>
            </Link>
          </div>

          <div />
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 mt-12 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:static inset-y-16 left-0 z-40 w-64 bg-white border-r border-gray-200 overflow-y-auto transition-transform duration-300 ease-in-out`}
        >
          <nav className="py-6 px-4 space-y-1 flex flex-col h-full">
            <div className="space-y-1 flex-1">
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

            </div>

            {/* Logout button at the end */}
            <div className="border-t border-gray-200 pt-4 mt-4">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
              >
                <FaSignOutAlt className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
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

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        confirmButtonColor={confirmState.confirmButtonColor}
      />

    </div>
  );
}
