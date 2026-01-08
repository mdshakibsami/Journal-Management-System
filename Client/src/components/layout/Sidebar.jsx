/**
 * Sidebar Component
 * Navigation sidebar for authenticated users
 */

import { NavLink, useLocation } from "react-router-dom";
import {
  HiHome,
  HiDocumentAdd,
  HiDocumentText,
  HiClipboardCheck,
  HiUserGroup,
  HiCollection,
  HiArchive,
  HiSearch,
  HiCog,
  HiX,
  HiAcademicCap,
} from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { ROUTES, ROLES } from "../../utils/constants";

/**
 * Navigation items configuration based on user role
 */
const getNavItems = (role) => {
  // Common items for all authenticated users
  const commonItems = [
    {
      label: "Dashboard",
      path: ROUTES.DASHBOARD,
      icon: HiHome,
    },
  ];

  // Role-specific items
  const roleItems = {
    [ROLES.AUTHOR]: [
      {
        label: "My Submissions",
        path: ROUTES.MY_SUBMISSIONS,
        icon: HiDocumentText,
      },
      {
        label: "Submit Article",
        path: ROUTES.SUBMIT_ARTICLE,
        icon: HiDocumentAdd,
      },
    ],
    [ROLES.REVIEWER]: [
      {
        label: "Review Assignments",
        path: ROUTES.REVIEW_ASSIGNMENTS,
        icon: HiClipboardCheck,
      },
    ],
    [ROLES.EDITOR]: [
      {
        label: "My Submissions",
        path: ROUTES.MY_SUBMISSIONS,
        icon: HiDocumentText,
      },
      {
        label: "Submit Article",
        path: ROUTES.SUBMIT_ARTICLE,
        icon: HiDocumentAdd,
      },
      {
        label: "Manage Articles",
        path: ROUTES.MANAGE_ARTICLES,
        icon: HiCollection,
      },
      {
        label: "Review Assignments",
        path: ROUTES.REVIEW_ASSIGNMENTS,
        icon: HiClipboardCheck,
      },
    ],
    [ROLES.ADMIN]: [
      {
        label: "Manage Users",
        path: ROUTES.MANAGE_USERS,
        icon: HiUserGroup,
      },
      {
        label: "Manage Journals",
        path: ROUTES.MANAGE_JOURNALS,
        icon: HiCollection,
      },
      {
        label: "Manage Articles",
        path: ROUTES.MANAGE_ARTICLES,
        icon: HiDocumentText,
      },
    ],
  };

  // Shared browse items
  const browseItems = [
    {
      label: "Journals",
      path: ROUTES.JOURNALS,
      icon: HiAcademicCap,
    },
    {
      label: "Articles",
      path: ROUTES.ARTICLES,
      icon: HiDocumentText,
    },
    {
      label: "Archive",
      path: ROUTES.ARCHIVE,
      icon: HiArchive,
    },
    {
      label: "Search",
      path: ROUTES.SEARCH,
      icon: HiSearch,
    },
  ];

  // Settings
  const settingsItems = [
    {
      label: "Settings",
      path: ROUTES.SETTINGS,
      icon: HiCog,
    },
  ];

  return {
    main: [...commonItems, ...(roleItems[role] || [])],
    browse: browseItems,
    settings: settingsItems,
  };
};

/**
 * Sidebar Component
 * @param {object} props - Component props
 * @param {boolean} props.isOpen - Sidebar visibility (mobile)
 * @param {function} props.onClose - Close handler (mobile)
 */
const Sidebar = ({ isOpen = true, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const navItems = getNavItems(user?.role);

  /**
   * NavLink component with active styling
   */
  const NavItem = ({ item }) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;

    return (
      <NavLink
        to={item.path}
        onClick={onClose}
        className={`
          flex items-center gap-3 px-3 py-2 rounded-lg
          text-sm font-medium transition-colors
          ${
            isActive
              ? "bg-blue-50 text-blue-700"
              : "text-gray-700 hover:bg-gray-100"
          }
        `}
      >
        <Icon className="h-5 w-5 flex-shrink-0" />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  /**
   * Section title component
   */
  const SectionTitle = ({ children }) => (
    <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
      {children}
    </h3>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 lg:top-16 left-0
          h-screen lg:h-[calc(100vh-4rem)]
          w-64 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          z-50 lg:z-0
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Mobile header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 lg:hidden">
          <span className="text-lg font-bold text-gray-900">Menu</span>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100%-60px)] lg:h-full">
          {/* Main navigation */}
          <div>
            <SectionTitle>Main</SectionTitle>
            <div className="mt-2 space-y-1">
              {navItems.main.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>

          {/* Browse section */}
          <div>
            <SectionTitle>Browse</SectionTitle>
            <div className="mt-2 space-y-1">
              {navItems.browse.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>

          {/* Settings section */}
          <div>
            <SectionTitle>Account</SectionTitle>
            <div className="mt-2 space-y-1">
              {navItems.settings.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
