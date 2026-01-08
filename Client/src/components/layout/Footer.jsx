/**
 * Footer Component
 * Site footer with links and copyright
 */

import { Link } from "react-router-dom";
import { HiAcademicCap } from "react-icons/hi";

/**
 * Footer Component
 */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <HiAcademicCap className="h-8 w-8 text-blue-400" />
              <div>
                <span className="text-lg font-bold">JKNRU</span>
                <span className="text-xs block text-gray-400">
                  Journal Management System
                </span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              The official journal publication management system of Jatiya Kabi
              Kazi Nazrul Islam University. Supporting international research
              visibility, DOI integration, and digital archiving.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/journals"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Browse Journals
                </Link>
              </li>
              <li>
                <Link
                  to="/articles"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Published Articles
                </Link>
              </li>
              <li>
                <Link
                  to="/archive"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Archive
                </Link>
              </li>
              <li>
                <Link
                  to="/submit-article"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Submit Article
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">
              Resources
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Author Guidelines
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Reviewer Guidelines
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Publication Ethics
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm">
            © {currentYear} Jatiya Kabi Kazi Nazrul Islam University. All rights
            reserved.
          </p>
          <div className="flex gap-6">
            <a
              href="#"
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
