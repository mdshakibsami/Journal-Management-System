import { useState } from "react";
import { Outlet, Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { ROLES } from "../constants/roles";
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
  const { user } = useAuth();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const handleLogout = async () => {
    showConfirm({
      title: "Logout?",
      message: "Are you sure you want to logout?",
      confirmText: "Yes, logout",
      confirmButtonColor: "bg-burgundy hover:bg-burgundy-hover",
      onConfirm: async () => {
        await logout();
        navigate("/auth/login");
      },
    });
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isEditor = user?.role === ROLES.EDITOR;
  const isReviewer = user?.role === ROLES.REVIEWER;
  const isEditorOrAdmin = isAdmin || isEditor;

  const menuSections = [
    {
      label: "Author Workspace",
      items: [
        { name: "My Articles", icon: MdArticle, path: "/dashboard/articles" },
        { name: "Profile", icon: CgProfile, path: "/dashboard/profile" },
      ],
    },
    ...(isEditorOrAdmin
      ? [
          {
            label: "Editorial",
            items: [
              { name: "All Articles", icon: FaList, path: "/dashboard/all-articles" },
            ],
          },
        ]
      : []),
    ...(isReviewer
      ? [
          {
            label: "Review",
            items: [
              {
                name: "Assigned Reviews",
                icon: FaFileAlt,
                path: "/dashboard/review-articles",
              },
            ],
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            label: "Production",
            items: [
              {
                name: "Accepted Articles",
                icon: FaNewspaper,
                path: "/dashboard/accepted-articles",
              },
            ],
          },
          {
            label: "Administration",
            items: [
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
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="flex h-screen flex-col bg-paper">
      <header className="fixed left-0 right-0 top-0 z-50 h-16 border-b border-hairline bg-white">
        <div className="flex h-full items-center justify-between gap-4 pr-4 md:pr-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="ml-2 rounded-md p-2 text-muted transition hover:bg-paper hover:text-navy lg:hidden"
              aria-label="Toggle dashboard navigation"
            >
              {isMobileMenuOpen ? (
                <FaTimes className="h-5 w-5" />
              ) : (
                <FaBars className="h-5 w-5" />
              )}
            </button>
            <Link to="/" className="flex items-center gap-3 px-2">
              <img
                className="h-9 w-9 object-contain"
                src="/JMS_Logo.png"
                alt="Journal of Nazrul University"
              />
              <div className="leading-tight">
                <span className="block font-serif text-base font-semibold text-navy">
                  Journal of Nazrul University
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-muted sm:block">
                  Editorial Dashboard
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden rounded-md border border-hairline px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-navy sm:inline-block"
            >
              View Journal
            </Link>
            {user && (
              <div className="hidden items-center gap-2 border-l border-hairline pl-3 sm:flex">
                <span className="text-sm font-medium text-ink">
                  {user.name || user.username}
                </span>
                <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {user.role}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mt-16 flex flex-1 overflow-hidden">
        <aside
          className={`${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } fixed inset-y-16 left-0 z-40 w-64 overflow-y-auto border-r border-hairline bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0`}
        >
          <nav className="flex h-full flex-col px-3 py-6">
            <div className="flex-1 space-y-6">
              {menuSections.map((section) => (
                <div key={section.label}>
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">
                    {section.label}
                  </p>
                  <div className="space-y-0.5">
                    {section.items.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                          `flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? "border-burgundy bg-burgundy-soft text-navy"
                              : "border-transparent text-muted hover:bg-paper hover:text-navy"
                          }`
                        }
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-hairline pt-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-l-2 border-transparent px-3 py-2.5 text-sm font-medium text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy-soft"
              >
                <FaSignOutAlt className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-navy/40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        <main className="w-full flex-1 overflow-auto bg-paper">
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
