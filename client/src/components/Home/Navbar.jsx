import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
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
    `relative text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors pb-1 after:absolute after:left-0 after:-bottom-[2px] after:h-[2px] after:bg-burgundy after:transition-all ${
      active
        ? "text-navy after:w-full"
        : "text-muted after:w-0 hover:text-navy hover:after:w-full"
    }`;

  const mobileNavClass = ({ isActive }) =>
    `block w-full px-4 py-3 rounded-md border-l-2 transition text-sm font-medium ${
      isActive
        ? "border-burgundy bg-burgundy-soft text-burgundy"
        : "border-transparent text-ink hover:bg-paper"
    }`;

  useEffect(() => {
    if (mobileMenuOpen) setMobileMenuOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);

  return (
    <>
      <div className="bg-navy text-white/80">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-4 text-[11px] tracking-[0.06em] uppercase">
          <span>Jatiya Kabi Kazi Nazrul Islam University · Trishal, Mymensingh</span>
          <span className="hidden sm:inline text-white/60">Peer-Reviewed Academic Journal</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-hairline bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex min-h-[72px] items-center justify-between gap-6">
            <Link
              to="/"
              className="flex items-center gap-3 transition-opacity hover:opacity-85 min-w-0"
            >
              <div className="flex h-12 w-12 items-center justify-center flex-shrink-0">
                <img
                  className="object-contain w-full h-full"
                  src="/JMS_Logo.png"
                  alt="Journal of Nazrul University Logo"
                />
              </div>
              <div className="leading-tight min-w-0">
                <span className="block truncate font-serif text-[15px] font-semibold tracking-[-0.01em] text-navy sm:text-[19px]">
                  Journal of Nazrul University
                </span>
                <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-[0.16em] text-burgundy">
                  Scholarly Publishing &amp; Peer Review
                </span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
              <NavLink to="/" className={() => navClass(pathname === "/" && !hash)} end>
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

            <div className="hidden lg:flex items-center gap-3">
              {user ? (
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-navy text-white"
                        : "border border-navy text-navy hover:bg-navy hover:text-white"
                    }`
                  }
                >
                  <MdDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
              ) : (
                <>
                  <Link
                    to="/auth/login"
                    className="px-3 py-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth/register"
                    className="rounded-md bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-hover"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              onClick={toggleMobileMenu}
              className="lg:hidden rounded-md border border-hairline p-2 text-navy transition-colors hover:bg-paper flex-shrink-0"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
            >
              {mobileMenuOpen ? (
                <FiX className="w-5 h-5" />
              ) : (
                <FiMenu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            className="lg:hidden border-t border-hairline bg-white px-4 pb-4 pt-3 space-y-1"
          >
            <NavLink to="/" className={mobileNavClass} end>
              Home
            </NavLink>
            <NavLink to="/current-issue" className={mobileNavClass}>
              Current Issue
            </NavLink>
            <NavLink to="/archives" className={mobileNavClass}>
              Archives
            </NavLink>
            <NavLink to="/about-journal" className={mobileNavClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={mobileNavClass}>
              Contact
            </NavLink>

            <div className="mt-2 space-y-2 border-t border-hairline pt-3">
              {user ? (
                <NavLink
                  to="/dashboard"
                  className="flex items-center justify-center gap-2 rounded-md bg-navy px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <MdDashboard size={18} />
                  Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink to="/auth/login" className={mobileNavClass}>
                    Login
                  </NavLink>
                  <Link
                    to="/auth/register"
                    className="block w-full rounded-md bg-navy px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-navy-hover"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
