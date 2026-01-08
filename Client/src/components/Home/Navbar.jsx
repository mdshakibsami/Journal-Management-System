import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { logout, user } = useAuth();
  const links = (
    <>
      <li>
        <Link to="/">Home</Link>
      </li>

      <li>
        <Link to="/articles">Articles</Link>
      </li>

      <li>
        <Link to="/issues">Issues</Link>
      </li>

      {/* Dropdown */}
      <li>
        <details>
          <summary>Guidelines</summary>
          <ul className="p-2">
            <li>
              <Link to="/guidelines/authors">Author Guidelines</Link>
            </li>
            <li>
              <Link to="/guidelines/reviewers">Reviewer Guidelines</Link>
            </li>
            <li>
              <Link to="/ethics">Ethics & Policies</Link>
            </li>
          </ul>
        </details>
      </li>

      <li>
        <Link to="/editorial-board">Editorial Board</Link>
      </li>

      <li>
        <Link to="/about">About</Link>
      </li>

      <li>
        <Link to="/contact">Contact</Link>
      </li>
    </>
  );

  return (
    <div className="sticky top-0 z-50">
      <div className="navbar bg-base-100 shadow-sm">
        {/* Navbar Start */}
        <div className="navbar-start">
          <div className="dropdown">
            <label tabIndex={0} className="btn btn-ghost lg:hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h8m-8 6h16"
                />
              </svg>
            </label>
            {/* Mobile Menu */}
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content bg-base-100 rounded-box mt-3 w-60 p-2 shadow"
            >
              {links}
            </ul>
            +
          </div>

          {/* Logo */}
          <Link to="/" className="text-xl font-bold">
            JournalSys
          </Link>
        </div>

        {/* Navbar Center (Desktop) */}
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1 gap-1">{links}</ul>
        </div>

        {/* Navbar End */}
        <div className="navbar-end gap-2">
          {user ? (
            <>
              <Link onClick={() => logout()} className="btn btn-primary">
                Logout
              </Link>
            </>
          ) : (
            <>
              <Link to="/auth/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/auth/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
