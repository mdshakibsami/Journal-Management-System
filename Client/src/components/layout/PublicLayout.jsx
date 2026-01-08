/**
 * Public Layout Component
 * Layout wrapper for public pages (home, browse, etc.)
 */

import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

/**
 * PublicLayout Component
 * Header and footer without sidebar for public pages
 */
const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header />

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default PublicLayout;
