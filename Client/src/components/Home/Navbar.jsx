import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { FiMenu, FiX } from "react-icons/fi";
import { FaBook } from "react-icons/fa";
import { useState } from "react";

export default function HomeHeader() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b-2 border-green-600">
      <div className="max-w-11/12 mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo & Platform Name */}
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition"
          >
            <div className="flex items-center justify-center">
              <img className="h-40 w-40" src="JMS_Logo.png"></img>
            </div>
            {/* // <span className="text-xl font-bold text-gray-900">JournalSys</span> */}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8 items-center">
            <a
              href="#"
              className="text-gray-700 hover:text-green-600 transition font-medium"
            >
              Home
            </a>
            <a
              href="#journals"
              className="text-gray-700 hover:text-green-600 transition font-medium"
            >
              Journals
            </a>
            <a
              href="#articles"
              className="text-gray-700 hover:text-green-600 transition font-medium"
            >
              Articles
            </a>
            <a
              href="#"
              className="text-gray-700 hover:text-green-600 transition font-medium"
            >
              About
            </a>
            <a
              href="#"
              className="text-gray-700 hover:text-green-600 transition font-medium"
            >
              Contact
            </a>
          </nav>

          {/* Right Side: Auth & CTA */}
          <div className="hidden md:flex gap-4 items-center">
            {user ? (
              <>
                <span className="text-gray-700 font-medium">
                  {user.username}
                </span>
                <button
                  onClick={logout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition"
                >
                  Logout
                </button>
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
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition">
              Submit Manuscript
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition"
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
          <nav className="md:hidden mt-4 pb-4 border-t pt-4 space-y-3">
            <a
              href="#"
              className="block text-gray-700 hover:text-green-600 transition font-medium"
            >
              Home
            </a>
            <a
              href="#journals"
              className="block text-gray-700 hover:text-green-600 transition font-medium"
            >
              Journals
            </a>
            <a
              href="#articles"
              className="block text-gray-700 hover:text-green-600 transition font-medium"
            >
              Articles
            </a>
            <a
              href="#"
              className="block text-gray-700 hover:text-green-600 transition font-medium"
            >
              About
            </a>
            <a
              href="#"
              className="block text-gray-700 hover:text-green-600 transition font-medium"
            >
              Contact
            </a>
            <div className="pt-3 space-y-2 border-t">
              {user ? (
                <>
                  <p className="text-gray-700 font-medium">{user.username}</p>
                  <button
                    onClick={logout}
                    className="w-full bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition"
                  >
                    Logout
                  </button>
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
              <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition">
                Submit Manuscript
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
