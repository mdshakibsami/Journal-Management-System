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

  const mobileNavClass = ({ isActive }) =>
    `block w-full px-4 py-3 rounded-lg border-l-4 transition text-sm font-medium ${
      isActive
        ? "border-green-600 bg-green-50 text-green-700"
        : "border-transparent text-gray-700 hover:bg-gray-50"
    }`;

  const mobileAuthClass = ({ isActive }) =>
    `block w-full px-4 py-3 rounded-lg border-l-4 transition text-sm font-medium ${
      isActive
        ? "border-green-600 bg-green-50 text-green-700"
        : "border-transparent text-gray-700 hover:bg-gray-50"
    }`;

  // Close mobile menu on route/hash change for better UX
  useEffect(() => {
    if (mobileMenuOpen) setMobileMenuOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);

  return (
      <header className="bg-white/95 backdrop-blur supports-[backdrop-filter]:backdrop-blur shadow-sm py-2 md:py-3 sticky top-0 z-50 border-b-2 border-green-600">
      <div className="max-w-11/12 mx-auto px-2 md:px-4">
        <div className="flex justify-between items-center">
          {/* Logo & Platform Name */}
          <Link
            to="/"
            className="flex items-center gap-2 md:gap-3 hover:opacity-80 transition flex-shrink-0"
          >
            <div className="flex w-10 md:w-12 h-10 md:h-12 items-center justify-center">
              <img
                className="object-contain w-full h-full"
                src="/JMS_Logo.png"
                alt="Journal of Nazrul University Logo"
              />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm md:text-lg font-bold ibm-plex-sans text-gray-900 leading-tight block">
                Journal of Nazrul University
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-4 lg:gap-8 items-center">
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
          <div className="hidden md:flex gap-3 lg:gap-4 items-center">
            {user ? (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 lg:px-4 py-2 rounded-lg transition font-medium text-sm lg:text-base ${
                    isActive
                      ? "bg-green-600 text-white"
                      : "text-gray-700 hover:bg-green-100"
                  }`
                }
              >
                <MdDashboard size={20} />
                <span className="hidden lg:inline">Dashboard</span>
              </NavLink>
            ) : (
              <>
                <Link
                  to="/auth/login"
                  className="text-gray-700 hover:text-green-600 font-medium transition text-sm lg:text-base"
                >
                  Login
                </Link>
                <Link
                  to="/auth/register"
                  className="px-3 lg:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition text-sm lg:text-base"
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
              <FiX className="w-5 h-5 md:w-6 md:h-6" />
            ) : (
              <FiMenu className="w-5 h-5 md:w-6 md:h-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            className="md:hidden mt-3 pb-3 border-t pt-3 space-y-2"
          >
            <NavLink to="/" className={mobileNavClass} end>
              Home
            </NavLink>
            <NavLink to="/about-journal" className={mobileNavClass}>
              About
            </NavLink>
            <NavLink to="/current-issue" className={mobileNavClass}>
              Current Issue
            </NavLink>
            <NavLink to="/archives" className={mobileNavClass}>
              Archives
            </NavLink>
            <NavLink to="/contact" className={mobileNavClass}>
              Contact
            </NavLink>

            <div className="pt-2 space-y-2 border-t">
              {user ? (
                <NavLink to="/dashboard" className={mobileAuthClass}>
                  Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink to="/auth/login" className={mobileAuthClass}>
                    Login
                  </NavLink>
                  <NavLink
                    to="/auth/register"
                    className={({ isActive }) =>
                      `block w-full px-4 py-3 rounded-lg border-l-4 transition text-sm font-medium ${
                        isActive
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-transparent bg-green-600 text-white hover:bg-green-700"
                      }`
                    }
                  >
                    Register
                  </NavLink>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
      </header>
  );
}
