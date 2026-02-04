import { FaLinkedin, FaFacebook } from "react-icons/fa";
import { useEffect, useState } from "react";
import { getPublicSettings } from "../../api/settings.api";

export default function HomeFooter() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getPublicSettings();
        setSettings(response.data.data || response.data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return (
    <footer className="bg-gray-900 text-gray-300 border-t-4 border-green-600">
      <div className="max-w-11/12 mx-auto px-4 py-8 md:py-12">
        <div className="grid gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-6 md:mb-8">
          {/* About */}
          <div className="text-center sm:text-left">
            <h3 className="text-white font-semibold ibm-plex-sans mb-3 md:mb-4 text-sm md:text-base">
              About Us
            </h3>
            <p className="text-xs md:text-sm libre-baskerville text-gray-400">
              A comprehensive platform for peer-reviewed academic publishing and
              research collaboration.
            </p>
          </div>

          {/* Policies */}
          <div className="text-center sm:text-left">
            <h3 className="text-white font-semibold ibm-plex-sans mb-3 md:mb-4 text-sm md:text-base">
              Policies
            </h3>
            <ul className="space-y-2 text-xs md:text-sm">
              <li>
                <a
                  href="/about-journal#plagiarism-policy"
                  className="hover:text-green-600 transition"
                >
                  Plagiarism Policy
                </a>
              </li>
              <li>
                <a
                  href="/about-journal#ai-score"
                  className="hover:text-green-600 transition"
                >
                  AI Score Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="text-center sm:text-left">
            <h3 className="text-white font-semibold ibm-plex-sans mb-3 md:mb-4 text-sm md:text-base">
              Resources
            </h3>
            <ul className="space-y-2 text-xs md:text-sm">
              <li>
                <a
                  href="/about-journal#author-guidelines"
                  className="hover:text-green-600 transition"
                >
                  Author Guidelines
                </a>
              </li>
              <li>
                <a
                  href="/about-journal#editorial-board"
                  className="hover:text-green-600 transition"
                >
                  Editorial Board
                </a>
              </li>

              <li>
                <a
                  href="/about-journal#call-for-papers"
                  className="hover:text-green-600 transition"
                >
                  Call for Papers
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="text-center sm:text-left">
            <h3 className="text-white font-semibold ibm-plex-sans mb-3 md:mb-4 text-sm md:text-base">
              Contact
            </h3>
            <ul className="space-y-2 text-xs md:text-sm">
              {settings?.contractInfo ? (
                <>
                  <li>Email: {settings.contractInfo.email}</li>
                  <li>Phone: {settings.contractInfo.phone}</li>
                </>
              ) : (
                <>
                  <li>Email: info@journalpublishing.com</li>
                  <li>Phone: +1 (555) 123-4567</li>
                </>
              )}
              <li>
                <a href="/contact" className="hover:text-green-600 transition">
                  Contact Form
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-6 md:pt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs md:text-sm text-gray-500 text-center sm:text-left">
              © 2026 Journal Management System. All rights reserved.
            </p>
            <div className="flex gap-4 items-center">
              {settings?.socialLinks?.linkedin && (
                <a
                  href={settings.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-600 transition"
                  title="LinkedIn"
                >
                  <FaLinkedin className="text-lg" />
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-600 transition"
                  title="Facebook"
                >
                  <FaFacebook className="text-lg" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
