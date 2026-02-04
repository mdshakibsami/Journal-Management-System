import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiMenu, FiX } from "react-icons/fi";
import { useEffect, useState } from "react";
import { MdDashboard } from "react-icons/md";

export default function Navbar() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hash, pathname } = useLocation();

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const navClass = (active) =>
    `text-gray-700 font-medium transition pb-1 border-b-2 ${
      active
        ? "border-green-600 text-green-700"
        : "border-transparent hover:text-green-600"
    }`;

  // Close mobile menu on route/hash change for better UX
  useEffect(() => {
    if (mobileMenuOpen) setMobileMenuOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);

  return (
    <header className="bg-white/95 backdrop-blur supports-[backdrop-filter]:backdrop-blur shadow-sm py-2 sticky top-0 z-50 border-b-2 border-green-600">
      <div className="max-w-11/12 mx-auto ">
        <div className="flex justify-between items-center">
          {/* Logo & Platform Name */}
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-80 transition"
          >
            <div className="flex w-12 h-12 items-center justify-center">
              <img
                className="object-contain w-full h-full"
                src="/JMS_Logo.png"
                alt="Journal of Nazrul University Logo"
              />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-bold text-gray-900 leading-tight block">
                Journal of Nazrul University
              </span>
              {/* <span className="text-xs text-gray-500 leading-tight">
                Science & Technology
              </span> */}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-6 lg:gap-8 items-center">
            <NavLink
              to="/"
              className={() => navClass(pathname === "/" && !hash)}
              end
            >
              Home
            </NavLink>

            <NavLink
              to="/current-issue"
              className={() => navClass(pathname === "/current-issue")}
            >
              Current Issue
            </NavLink>
            <NavLink
              to="/archives"
              className={() => navClass(pathname === "/archives")}
            >
              Archives
            </NavLink>
            <NavLink
              to="/about-journal"
              className={() => navClass(pathname === "/about-journal")}
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={() => navClass(pathname === "/contact")}
            >
              Contact
            </NavLink>
          </nav>

          {/* Right Side: Auth & CTA */}
          <div className="hidden md:flex gap-4 items-center">
            {user ? (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${
                    isActive
                      ? "bg-green-600 text-white"
                      : "text-gray-700 hover:bg-green-100"
                  }`
                }
              >
                <MdDashboard size={22} />
                <span className="hidden lg:inline">Dashboard</span>
              </NavLink>
            ) : (
              <>
                <Link
                  to="/auth/login"
                  className="text-gray-700 hover:text-green-600 font-medium transition"
                >
                  Login
                </Link>
                <Link
                  to="/auth/register"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
          >
            {mobileMenuOpen ? (
              <FiX className="w-6 h-6" />
            ) : (
              <FiMenu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            className="md:hidden mt-3 pb-4 border-t pt-4 space-y-3"
          >
            <NavLink
              to="/"
              className={() => navClass(pathname === "/" && !hash)}
              end
            >
              Home
            </NavLink>
            <NavLink
              to="/about-journal"
              className={() => navClass(pathname === "/about-journal")}
            >
              About
            </NavLink>
            <NavLink
              to="/current-issue"
              className={() => navClass(pathname === "/current-issue")}
            >
              Current Issue
            </NavLink>
            <NavLink
              to="/archives"
              className={() => navClass(pathname === "/archives")}
            >
              Archives
            </NavLink>
            <NavLink
              to="/contact"
              className={() => navClass(pathname === "/contact")}
            >
              Contact
            </NavLink>

            <div className="pt-3 space-y-2 border-t">
              {user ? (
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-lg transition font-medium ${
                      isActive
                        ? "bg-green-600 text-white"
                        : "text-gray-700 hover:bg-green-100"
                    }`
                  }
                >
                  <MdDashboard size={22} />
                  Dashboard
                </NavLink>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    className="block text-center text-gray-700 hover:text-green-600 font-medium transition py-2"
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth/register"
                    className="block text-center bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition py-2"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
