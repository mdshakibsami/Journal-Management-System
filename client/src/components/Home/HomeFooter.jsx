import { unwrapApiData } from "../../utils/apiResponse.js";
import { FaLinkedin, FaFacebook } from "react-icons/fa";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPublicSettings } from "../../api/settings.api";

export default function HomeFooter() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getPublicSettings();
        setSettings(unwrapApiData(response));
      } catch {
        // Keep fallback footer content when settings cannot be loaded.
      }
    };

    fetchSettings();
  }, []);

  return (
    <footer className="bg-navy text-white/70">
      <div className="h-1 bg-burgundy" />
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3 mb-5">
              <img
                src="/JMS_Logo.png"
                alt="Journal of Nazrul University"
                className="h-11 w-11 object-contain"
              />
              <span className="font-serif text-xl font-semibold text-white">
                Journal of Nazrul University
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/60">
              A scholarly platform for peer-reviewed academic publishing,
              editorial management, and open research dissemination.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
              Policies
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="/about-journal#plagiarism-policy"
                  className="transition-colors hover:text-white"
                >
                  Plagiarism Policy
                </a>
              </li>
              <li>
                <a
                  href="/about-journal#ai-score"
                  className="transition-colors hover:text-white"
                >
                  AI Score Policy
                </a>
              </li>
              <li>
                <Link to="/about-journal" className="transition-colors hover:text-white">
                  Publication Ethics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
              Resources
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="/about-journal#author-guidelines"
                  className="transition-colors hover:text-white"
                >
                  Author Guidelines
                </a>
              </li>
              <li>
                <a
                  href="/about-journal#editorial-board"
                  className="transition-colors hover:text-white"
                >
                  Editorial Board
                </a>
              </li>
              <li>
                <a
                  href="/about-journal#call-for-papers"
                  className="transition-colors hover:text-white"
                >
                  Call for Papers
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
              Contact
            </h3>
            <ul className="space-y-3 text-sm">
              {settings?.contractInfo?.email ? (
                <li>
                  <a
                    href={`mailto:${settings.contractInfo.email}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.contractInfo.email}
                  </a>
                </li>
              ) : (
                <li>info@journalpublishing.com</li>
              )}
              <li className="tabular-nums">
                {settings?.contractInfo?.phone || "+1 (555) 123-4567"}
              </li>
              <li className="pt-1 text-xs leading-relaxed text-white/45">
                Jatiya Kabi Kazi Nazrul Islam University
                <br />
                Trishal, Mymensingh, Bangladesh
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-white/45">
              © 2026 Journal of Nazrul University. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {settings?.socialLinks?.linkedin && (
                <a
                  href={settings.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/55 transition-colors hover:text-white"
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
                  className="text-white/55 transition-colors hover:text-white"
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
