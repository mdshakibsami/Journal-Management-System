import { unwrapApiData } from "../utils/apiResponse.js";
import { useEffect, useState } from "react";
import {
  fetchCallForPaperPdfBlob,
  getPublicSettings,
  getLatestCallForPaperPdf,
} from "../api/settings.api";
import { getStaffInfo } from "../api/public.api";
import AboutJournalHero from "../components/About/AboutJournalHero";
import JournalOverviewSection from "../components/About/JournalOverviewSection";
import AuthorGuidelinesSection from "../components/About/AuthorGuidelinesSection";
import CallForPapersSection from "../components/About/CallForPapersSection";
import EditorialBoardSection from "../components/About/EditorialBoardSection";

export default function AboutJournal() {
  const [settings, setSettings] = useState(null);
  const [staffInfo, setStaffInfo] = useState({ admin: null, editors: [] });
  const [latestCfp, setLatestCfp] = useState(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getPublicSettings();
        setSettings(unwrapApiData(response));
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      }
    };

    const fetchStaffInfo = async () => {
      try {
        const response = await getStaffInfo();
        const data = unwrapApiData(response);
        setStaffInfo({
          admin: data.admin || null,
          editors: data.editors || [],
        });
      } catch (error) {
        console.error("Failed to fetch staff information:", error);
      }
    };

    fetchSettings();
    fetchStaffInfo();
    const fetchLatestCfp = async () => {
      try {
        const response = await getLatestCallForPaperPdf();
        const data = unwrapApiData(response);
        setLatestCfp(data || null);
      } catch (error) {
        console.error("Failed to fetch latest CFP PDF:", error);
      }
    };
    fetchLatestCfp();
  }, []);

  useEffect(() => {
    let objectUrl = "";
    let isActive = true;

    const loadPreview = async () => {
      if (!latestCfp?.path) {
        setPreviewPdfUrl("");
        return;
      }

      try {
        const blob = await fetchCallForPaperPdfBlob();
        objectUrl = URL.createObjectURL(blob);

        if (isActive) {
          setPreviewPdfUrl(objectUrl);
        }
      } catch {
        if (isActive) {
          setPreviewPdfUrl("");
        }
      }
    };

    loadPreview();

    return () => {
      isActive = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [latestCfp?.path]);

  // Handle scroll to anchor on page load and when hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (hash) {
        const element = document.getElementById(hash);
        if (element) {
          setTimeout(() => {
            // Scroll the element to appear 100px from the top
            const elementPosition = element.offsetTop - 150;
            window.scrollTo({ top: elementPosition, behavior: "smooth" });
          }, 100);
        }
      }
    };

    // Handle initial load
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <AboutJournalHero />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <JournalOverviewSection />
        <AuthorGuidelinesSection settings={settings} />
        <CallForPapersSection
          latestCfp={latestCfp}
          previewPdfUrl={previewPdfUrl}
        />
        <EditorialBoardSection staffInfo={staffInfo} />
      </div>
    </div>
  );
}
