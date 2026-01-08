/**
 * Header Component
 * Main navigation header with user menu
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiX,
  HiUser,
  HiLogout,
  HiCog,
  HiChevronDown,
  HiAcademicCap,
} from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { Avatar, Button } from "../common";
import { ROUTES, ROLES } from "../../utils/constants";
import { capitalizeWords } from "../../utils/helpers";

/**
 * Header Component
 * @param {object} props - Component props
 * @param {function} props.onMenuClick - Mobile menu toggle handler
 */
const Header = ({ onMenuClick }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Handle logout
  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side - Logo and mobile menu button */}
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            {isAuthenticated && (
              <button
                onClick={onMenuClick}
                className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                aria-label="Toggle menu"
              >
                <HiMenu className="h-6 w-6" />
              </button>
            )}

            {/* Logo */}
            <Link to={ROUTES.HOME} className="flex items-center gap-2">
              <HiAcademicCap className="h-8 w-8 text-blue-600" />
              <div className="hidden sm:block">
                <span className="text-lg font-bold text-gray-900">JKNRU</span>
                <span className="text-xs block text-gray-500">
                  Journal Management
                </span>
              </div>
            </Link>
          </div>

          {/* Right side - Navigation and user menu */}
          <div className="flex items-center gap-4">
            {/* Public navigation links */}
            {!isAuthenticated && (
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  to={ROUTES.JOURNALS}
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Journals
                </Link>
                <Link
                  to={ROUTES.ARTICLES}
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Articles
                </Link>
                <Link
                  to={ROUTES.ARCHIVE}
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  Archive
                </Link>
              </nav>
            )}

            {/* Auth buttons or user menu */}
            {isAuthenticated ? (
              <div className="relative">
                {/* User menu button */}
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Avatar
                    src={user?.profileImage}
                    name={user?.name}
                    size="sm"
                  />
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-gray-700">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {capitalizeWords(user?.role)}
                    </p>
                  </div>
                  <HiChevronDown className="h-4 w-4 text-gray-500" />
                </button>

                {/* Dropdown menu */}
                {isUserMenuOpen && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsUserMenuOpen(false)}
                    />

                    {/* Menu */}
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                      {/* User info */}
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">
                          {user?.name}
                        </p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>

                      {/* Menu items */}
                      <div className="py-1">
                        <Link
                          to={ROUTES.DASHBOARD}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                        >
                          <HiUser className="h-4 w-4" />
                          Dashboard
                        </Link>
                        <Link
                          to={ROUTES.PROFILE}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                        >
                          <HiUser className="h-4 w-4" />
                          Profile
                        </Link>
                        <Link
                          to={ROUTES.SETTINGS}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50"
                        >
                          <HiCog className="h-4 w-4" />
                          Settings
                        </Link>
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-100 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 w-full"
                        >
                          <HiLogout className="h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to={ROUTES.LOGIN}>
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
