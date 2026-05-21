import {
  FaBook,
  FaGlobe,
  FaUserShield,
  FaCalendarAlt,
  FaUnlock,
  FaBalanceScale,
  FaCheckCircle,
  FaPenFancy,
  FaFileAlt,
  FaClipboardList,
  FaExclamationTriangle,
  FaUpload,
  FaUsers,
  FaUserTie,
  FaUserGraduate,
  FaEnvelope,
  FaDownload,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import { ENV } from "../utils/env";
import {
  getPublicSettings,
  getLatestCallForPaperPdf,
  getCallForPaperPdfUrl,
  getCallForPaperPdfPreviewUrl,
} from "../api/settings.api";
import { getStaffInfo, getFileUrl } from "../api/public.api";

export default function AboutJournal() {
  const [settings, setSettings] = useState(null);
  const [staffInfo, setStaffInfo] = useState({ admin: null, editors: [] });
  const [latestCfp, setLatestCfp] = useState(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getPublicSettings();
        setSettings(response.data.data || response.data);
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      }
    };

    const fetchStaffInfo = async () => {
      try {
        const response = await getStaffInfo();
        const data = response.data.data || response.data;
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
        const data = response.data.data || response.data;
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
        const response = await fetch(getCallForPaperPdfPreviewUrl());
        if (!response.ok) {
          throw new Error("Failed to load CFP preview");
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);

        if (isActive) {
          setPreviewPdfUrl(objectUrl);
        }
      } catch (error) {
        console.error("Failed to load CFP preview:", error);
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

  const handleDownloadPDF = async () => {
    try {
      if (!latestCfp?.path) return;
      const response = await fetch(getCallForPaperPdfUrl(latestCfp.path));
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = latestCfp.originalName || "call-for-paper.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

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
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("/about.jpg")' }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-green-600 to-green-800 opacity-85"></div>
        <div className="relative max-w-11/12 mx-auto px-4 py-10 sm:py-12 md:py-16">
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-4xl md:text-5xl font-bold ibm-plex-sans">
              About Journal
            </h1>
          </div>
          <p className="text-xl libre-baskerville text-green-100">
            Advancing knowledge through rigorous research and scholarly
            excellence
          </p>
        </div>
      </div>

      <div className="max-w-11/12 mx-auto px-4 py-12">
        {/* ==================== JOURNAL OVERVIEW SECTION ==================== */}

        {/* Journal Overview */}
        <section
          id="journal-overview"
          className="bg-white rounded-xl shadow-md p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaBook className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Journal Overview
            </h2>
          </div>
          <p className="text-gray-700 libre-baskerville leading-relaxed text-lg text-justify">
            The <strong>Journal of Nazrul University </strong> is a
            peer-reviewed academic journal dedicated to publishing high-quality
            original research and scholarly articles in the field of science and
            technology. The journal aims to promote research excellence and the
            dissemination of knowledge at national and international levels.
          </p>
        </section>

        {/* Aims and Scope */}
        <section
          id="aims-and-scope"
          className="bg-white rounded-xl shadow-md p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaGlobe className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Aims and Scope
            </h2>
          </div>
          <p className="text-gray-700 libre-baskerville mb-4">
            The journal publishes research in the following areas:
          </p>
          <ul className="grid md:grid-cols-2 gap-3">
            {[
              "Computer Science & Information Technology",
              "Mathematics & Statistics",
              "Physics & Applied Physics",
              "Chemistry & Biochemistry",
              "Biology & Life Sciences",
              "Environmental Science",
              "Engineering & Technology",
              "Interdisciplinary studies related to the journal scope",
            ].map((area, index) => (
              <li key={index} className="flex items-center gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 shrink-0" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Policies Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Peer Review Policy */}
          <section
            id="peer-review"
            className="bg-white rounded-xl shadow-md p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <FaUserShield className="text-3xl text-purple-600" />
              <h2 className="text-xl font-bold text-gray-900">
                Peer Review Policy
              </h2>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 shrink-0" />
                <span>Double-blind peer review process</span>
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 shrink-0" />
                <span>Minimum two independent reviewers per manuscript</span>
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <FaCheckCircle className="text-green-500 mt-1 shrink-0" />
                <span>Ethical review practices strictly followed</span>
              </li>
            </ul>
          </section>

          {/* Publication Frequency */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaCalendarAlt className="text-3xl text-orange-600" />
              <h2 className="text-xl font-bold ibm-plex-sans text-gray-900">
                Publication Frequency
              </h2>
            </div>
            <p className="text-gray-700 text-lg">
              The journal is published <strong>biannually</strong> (twice per
              year), with issues released in June and December.
            </p>
          </section>

          {/* Open Access Policy */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaUnlock className="text-3xl text-green-600" />
              <h2 className="text-xl font-bold ibm-plex-sans text-gray-900">
                Open Access Policy
              </h2>
            </div>
            <p className="text-gray-700">
              All published articles are{" "}
              <strong>freely accessible to readers worldwide</strong>. We
              believe in removing barriers to knowledge and promoting the free
              exchange of ideas.
            </p>
          </section>

          {/* Ethics Statement */}
          <section className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <FaBalanceScale className="text-3xl text-red-600" />
              <h2 className="text-xl font-bold ibm-plex-sans text-gray-900">
                Ethics Statement
              </h2>
            </div>
            <p className="text-gray-700">
              The journal follows international publication ethics and
              plagiarism prevention standards, adhering to COPE (Committee on
              Publication Ethics) guidelines.
            </p>
          </section>
        </div>

        {/* ==================== AUTHOR GUIDELINES SECTION ==================== */}

        <div className="border-t-4 border-green-600 my-12"></div>

        <div id="author-guidelines" className="flex items-center gap-3 mb-8">
          <FaPenFancy className="text-4xl text-green-600" />
          <h2 className="text-3xl font-bold ibm-plex-sans text-gray-900">
            Author Guidelines
          </h2>
        </div>

        {/* Submission Requirements */}
        <section
          id="submission-requirements"
          className="bg-white rounded-xl shadow-md p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaClipboardList className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Submission Requirements
            </h2>
          </div>
          <p className="text-gray-700 libre-baskerville mb-4">
            Authors are requested to ensure that their manuscripts meet the
            following requirements:
          </p>
          <ul className="space-y-3">
            {[
              "Original and unpublished work",
              "Written in clear academic English",
              "Properly cited and referenced",
              "Free from plagiarism (maximum 20% similarity)",
              "Follows the journal's formatting guidelines",
            ].map((req, index) => (
              <li key={index} className="flex items-center gap-3 text-gray-700">
                <FaCheckCircle className="text-green-500 shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Manuscript Structure */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaFileAlt className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Manuscript Structure
            </h2>
          </div>
          <p className="text-gray-700 libre-baskerville mb-6">
            Please structure your manuscript according to the following format:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                num: 1,
                title: "Title",
                desc: "Clear, concise, and descriptive",
              },
              {
                num: 2,
                title: "Abstract",
                desc: "150–250 words summarizing the research",
              },
              { num: 3, title: "Keywords", desc: "3–6 keywords for indexing" },
              {
                num: 4,
                title: "Introduction",
                desc: "Background, objectives, and scope",
              },
              {
                num: 5,
                title: "Methodology",
                desc: "Research design, methods, and materials",
              },
              {
                num: 6,
                title: "Results & Discussion",
                desc: "Findings and their interpretation",
              },
              { num: 7, title: "Conclusion", desc: "Summary and implications" },
              {
                num: 8,
                title: "References",
                desc: "All cited sources in proper format",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
              >
                <span className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold shrink-0">
                  {item.num}
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Formatting Guidelines */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaPenFancy className="text-3xl text-purple-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Formatting Guidelines
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-serif text-green-700">Aa</span>
              </div>
              <p className="text-sm text-gray-500 mb-1 libre-baskerville">
                Font
              </p>
              <p className="font-semibold text-gray-800">
                {settings?.formatting?.font || "Times New Roman"}
              </p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-700">
                  {settings?.formatting?.fontSize || "12"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Font Size</p>
              <p className="font-semibold text-gray-800">
                {settings?.formatting?.fontSize || "12"} pt
              </p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-700">
                  {settings?.formatting?.lineSpacing || "1.5"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Line Spacing</p>
              <p className="font-semibold text-gray-800">
                {settings?.formatting?.lineSpacing || "1.5"} lines
              </p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-bold text-orange-700">
                  {(settings?.formatting?.citationStyle || "APA").substring(
                    0,
                    3,
                  )}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-1">Citation Style</p>
              <p className="font-semibold text-gray-800">
                {settings?.formatting?.citationStyle || "APA 7th Edition"}
              </p>
            </div>
          </div>
        </section>

        {/* AI Score Policy */}
        <section
          id="ai-score"
          className="bg-green-50 border border-green-200 rounded-xl p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaCheckCircle className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-green-800">
              AI Score
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-green-700 libre-baskerville">
              All submissions are assessed using AI-detection tools to ensure
              originality and proper authorship.
            </p>
            <div className="flex items-center gap-4 p-4 bg-white rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">
                  {settings?.aiScore || "15"}%
                </p>
                <p className="text-sm text-gray-600">Maximum AI Score</p>
              </div>
              <div className="border-l border-gray-300 pl-4">
                <p className="text-gray-700">
                  Manuscripts exceeding this threshold may be returned for
                  clarification or revision.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Plagiarism Policy */}
        <section
          id="plagiarism-policy"
          className="bg-red-50 border border-red-200 rounded-xl p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaExclamationTriangle className="text-3xl text-red-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-red-800">
              Plagiarism Policy
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-red-700 libre-baskerville">
              All submissions are checked using plagiarism detection software
              before the review process.
            </p>
            <div className="flex items-center gap-4 p-4 bg-white rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-600">
                  {settings?.plagiarismScore || "20"}%
                </p>
                <p className="text-sm text-gray-600">Maximum Similarity</p>
              </div>
              <div className="border-l border-gray-300 pl-4">
                <p className="text-gray-700">
                  Manuscripts exceeding this threshold may be rejected or
                  returned for revision. Self-plagiarism is also monitored.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Submission Process */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUpload className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900">
              Submission Process
            </h2>
          </div>
          <p className="text-gray-700 libre-baskerville mb-6">
            Online submission through the journal system. Follow these steps:
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUsers className="text-2xl text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 1</h3>
              <p className="text-gray-600">Register for an account</p>
            </div>
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUserTie className="text-2xl text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 2</h3>
              <p className="text-gray-600">Log in to your dashboard</p>
            </div>
            <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 transition">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUpload className="text-2xl text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Step 3</h3>
              <p className="text-gray-600">Submit your manuscript</p>
            </div>
          </div>
        </section>

        {/* ==================== CALL FOR PAPER SECTION ==================== */}

        <div className="flex items-center gap-3 my-10 mb-8">
          <FaFileAlt className="text-4xl text-green-600" />
          <h2 className="text-3xl font-bold ibm-plex-sans text-gray-900">
            Call for Papers
          </h2>
        </div>

        <section
          id="call-for-papers"
          className="bg-white rounded-xl my-10   shadow-md p-5 sm:p-6 md:p-8 mb-8"
        >
          <div className="flex flex-col lg:flex-row  gap-6">
            {/* Download Section */}
            <div className="flex flex-col justify-between w-full lg:w-64">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                  Download Call for Papers
                </h3>
                <p className="text-sm sm:text-base text-gray-700 mb-6">
                  Access the complete Call for Papers document with all
                  submission guidelines, important dates, and author
                  requirements.
                </p>
              </div>

              <button
                onClick={handleDownloadPDF}
                disabled={!latestCfp?.path}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition w-full text-sm sm:text-base"
              >
                <FaDownload />
                Download PDF
              </button>
            </div>

            {/* PDF Preview */}
            <div className="flex-1 bg-gray-100 rounded-lg border-2 border-red-500 overflow-hidden h-125 lg:h-150">
              {previewPdfUrl ? (
                <iframe
                  src={previewPdfUrl}
                  title="Call for Papers PDF"
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">
                  {latestCfp?.path
                    ? "Loading Call for Papers PDF preview..."
                    : "No Call for Papers PDF available"}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ==================== EDITORIAL BOARD SECTION ==================== */}

        <div
          id="editorial-board"
          className="border-t-4 border-green-600 my-12"
        ></div>

        <div className="flex items-center gap-3 mb-8">
          <FaUsers className="text-4xl text-green-600" />
          <h2 className="text-3xl font-bold ibm-plex-sans text-gray-900">
            Editorial Board
          </h2>
        </div>

        {/* Editor-in-Chief */}
        <section className="bg-white rounded-xl shadow-md p-8 mb-8 max-w-md mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            <FaUserTie className="text-3xl text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Editor-in-Chief
            </h2>
          </div>

          {staffInfo.admin ? (
            <div className="flex flex-col items-center text-center py-4">
              {staffInfo.admin.profileImage ? (
                <img
                  src={getFileUrl(staffInfo.admin.profileImage)}
                  alt={staffInfo.admin.name}
                  className="w-32 h-32 rounded-full object-cover shadow-lg mb-4"
                />
              ) : (
                <div className="w-32 h-32 bg-linear-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center shadow-lg mb-4">
                  <FaUserTie className="text-5xl text-white" />
                </div>
              )}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {staffInfo.admin.name}
              </h3>
              {staffInfo.admin.organization && (
                <p className="text-gray-600">{staffInfo.admin.organization}</p>
              )}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Editor-in-Chief information not available
            </p>
          )}
        </section>

        {/* Associate Editors */}
        <section
          id="associate-editors"
          className="bg-white rounded-xl shadow-md p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaUserGraduate className="text-3xl text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Associate Editors
            </h2>
          </div>
          {staffInfo.editors && staffInfo.editors.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {staffInfo.editors.map((editor, index) => (
                <div
                  key={index}
                  className="text-center p-6 bg-gray-50 rounded-xl hover:shadow-md transition"
                >
                  {editor.profileImage ? (
                    <img
                      src={getFileUrl(editor.profileImage)}
                      alt={editor.name}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-4"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FaUserGraduate className="text-3xl text-blue-600" />
                    </div>
                  )}
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {editor.name}
                  </h3>
                  {editor.organization && (
                    <p className="text-gray-600 text-sm">
                      {editor.organization}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No associate editors currently assigned
            </p>
          )}
        </section>

        {/* Editorial Board Members
        <section className="bg-white rounded-xl shadow-md p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUsers className="text-3xl text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Editorial Board Members
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {editorialBoardMembers.map((member, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <h3 className="font-semibold text-gray-900 mb-1">
                  {member.name}
                </h3>
                <div className="flex items-center gap-1 text-gray-600 text-sm mb-1">
                  <FaUniversity className="flex-shrink-0" />
                  <span>{member.institution}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <FaGlobe className="flex-shrink-0" />
                  <span>{member.country}</span>
                </div>
              </div>
            ))}
          </div>
        </section> */}
      </div>
    </div>
  );
}
