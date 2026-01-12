import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiMenu, FiX } from "react-icons/fi";
import { useEffect, useState, useMemo } from "react";
import { ENV } from "../../utils/env";

export default function Navbar() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { hash, pathname } = useLocation();

  const avatarUrl = useMemo(() => {
    const image = user?.profileImage;
    if (!image) return null;
    if (/^https?:\/\//i.test(image)) return image;

    const backendUrl = ENV?.BACKEND_URL || "";
    const normalized = image.replace(/^\//, "");
    const base = backendUrl.replace(/\/$/, "");

    return `${base}/${normalized}`;
  }, [user?.profileImage]);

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
      <div className="max-w-11/12 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo & Platform Name */}
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition"
          >
            <div className="flex w-20 h-10 items-center justify-center">
              <img
                className="object-contain max-h-10"
                src="JMS_Logo.png"
                alt="Journal Management System logo"
              />
            </div>
            {/* // <span className="text-xl font-bold text-gray-900">JournalSys</span> */}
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
              to="/#journals"
              className={() => navClass(hash === "#journals")}
            >
              Journals
            </NavLink>
            <NavLink
              to="/#articles"
              className={() => navClass(hash === "#articles")}
            >
              Articles
            </NavLink>
            <NavLink to="/#about" className={() => navClass(hash === "#about")}>
              About
            </NavLink>
            <NavLink
              to="/#contact"
              className={() => navClass(hash === "#contact")}
            >
              Contact
            </NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
          </nav>

          {/* Right Side: Auth & CTA */}
          <div className="hidden md:flex gap-4 items-center">
            {user ? (
              <>
                <Link to="/profile" className="hover:opacity-80 transition">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-300 bg-gray-100 flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={user?.name || "Profile"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-600 font-semibold text-lg">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                      </span>
                    )}
                  </div>
                </Link>
              </>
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
                  className="text-gray-700 hover:text-green-600 font-medium transition"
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
              to="/#journals"
              className={() => navClass(hash === "#journals")}
            >
              Journals
            </NavLink>
            <NavLink
              to="/#articles"
              className={() => navClass(hash === "#articles")}
            >
              Articles
            </NavLink>
            <NavLink to="/#about" className={() => navClass(hash === "#about")}>
              About
            </NavLink>
            <NavLink
              to="/#contact"
              className={() => navClass(hash === "#contact")}
            >
              Contact
            </NavLink>

            <NavLink to="/dashboard">Dashboard</NavLink>

            <div className="pt-3 space-y-2 border-t">
              {user ? (
                <>
                  <Link to="/profile" className="inline-block">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-300">
                      <img
                        src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Link>
                </>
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
                    className="block text-center text-gray-700 hover:text-green-600 font-medium transition py-2"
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
