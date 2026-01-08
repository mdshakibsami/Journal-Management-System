/**
 * Auth Layout Component
 * Layout wrapper for authentication pages (login, register)
 */

import { Outlet, Link } from "react-router-dom";
import { HiAcademicCap } from "react-icons/hi";
import { ROUTES } from "../../utils/constants";

/**
 * AuthLayout Component
 * Clean layout for login/register pages
 */
const AuthLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Simple header */}
      <header className="py-6 px-4">
        <Link
          to={ROUTES.HOME}
          className="flex items-center justify-center gap-2"
        >
          <HiAcademicCap className="h-10 w-10 text-blue-600" />
          <div className="text-center">
            <span className="text-xl font-bold text-gray-900 block">JKNRU</span>
            <span className="text-xs text-gray-500">
              Journal Management System
            </span>
          </div>
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>

      {/* Simple footer */}
      <footer className="py-6 text-center text-sm text-gray-500">
        <p>
          © {new Date().getFullYear()} Jatiya Kabi Kazi Nazrul Islam University
        </p>
      </footer>
    </div>
  );
};

export default AuthLayout;
