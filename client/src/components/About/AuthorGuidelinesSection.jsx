import {
  FaCheckCircle,
  FaClipboardList,
  FaExclamationTriangle,
  FaFileAlt,
  FaPenFancy,
  FaUpload,
  FaUserTie,
  FaUsers,
} from "react-icons/fa";

export default function AuthorGuidelinesSection({ settings }) {
  return (
    <>
        {/* ==================== AUTHOR GUIDELINES SECTION ==================== */}

        <div className="border-t-4 border-burgundy my-12"></div>

        <div id="author-guidelines" className="flex items-center gap-3 mb-8">
          <FaPenFancy className="text-4xl text-navy" />
          <h2 className="text-3xl font-semibold font-serif text-navy">
            Author Guidelines
          </h2>
        </div>

        {/* Submission Requirements */}
        <section
          id="submission-requirements"
          className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaClipboardList className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Submission Requirements
            </h2>
          </div>
          <p className="text-ink font-sans mb-4">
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
              <li key={index} className="flex items-center gap-3 text-ink">
                <FaCheckCircle className="text-navy shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Manuscript Structure */}
        <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaFileAlt className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Manuscript Structure
            </h2>
          </div>
          <p className="text-ink font-sans mb-6">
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
                className="flex items-start gap-4 p-4 bg-paper rounded-lg"
              >
                <span className="w-8 h-8 bg-navy text-white rounded-full flex items-center justify-center font-semibold shrink-0">
                  {item.num}
                </span>
                <div>
                  <h3 className="font-semibold text-navy">{item.title}</h3>
                  <p className="text-muted text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Formatting Guidelines */}
        <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaPenFancy className="text-3xl text-violet" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Formatting Guidelines
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-5 sm:p-6 bg-paper rounded-lg">
              <div className="w-16 h-16 bg-navy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-serif text-navy">Aa</span>
              </div>
              <p className="text-sm text-muted mb-1 font-sans">
                Font
              </p>
              <p className="font-semibold text-navy">
                {settings?.formatting?.font || "Times New Roman"}
              </p>
            </div>
            <div className="text-center p-5 sm:p-6 bg-paper rounded-lg">
              <div className="w-16 h-16 bg-navy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-semibold text-navy">
                  {settings?.formatting?.fontSize || "12"}
                </span>
              </div>
              <p className="text-sm text-muted mb-1">Font Size</p>
              <p className="font-semibold text-navy">
                {settings?.formatting?.fontSize || "12"} pt
              </p>
            </div>
            <div className="text-center p-5 sm:p-6 bg-paper rounded-lg">
              <div className="w-16 h-16 bg-violet-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-semibold text-violet">
                  {settings?.formatting?.lineSpacing || "1.5"}
                </span>
              </div>
              <p className="text-sm text-muted mb-1">Line Spacing</p>
              <p className="font-semibold text-navy">
                {settings?.formatting?.lineSpacing || "1.5"} lines
              </p>
            </div>
            <div className="text-center p-5 sm:p-6 bg-paper rounded-lg">
              <div className="w-16 h-16 bg-burgundy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-lg font-semibold text-burgundy">
                  {(settings?.formatting?.citationStyle || "APA").substring(
                    0,
                    3,
                  )}
                </span>
              </div>
              <p className="text-sm text-muted mb-1">Citation Style</p>
              <p className="font-semibold text-navy">
                {settings?.formatting?.citationStyle || "APA 7th Edition"}
              </p>
            </div>
          </div>
        </section>

        {/* AI Score Policy */}
        <section
          id="ai-score"
          className="bg-navy-soft border border-hairline rounded-lg p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaCheckCircle className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              AI Score
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-navy font-sans">
              All submissions are assessed using AI-detection tools to ensure
              originality and proper authorship.
            </p>
            <div className="border border-hairline flex items-center gap-4 p-4 bg-white rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-semibold text-navy">
                  {settings?.aiScore || "15"}%
                </p>
                <p className="text-sm text-muted">Maximum AI Score</p>
              </div>
              <div className="border-l border-line pl-4">
                <p className="text-ink">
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
          className="bg-burgundy-soft border border-burgundy-line rounded-lg p-5 sm:p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <FaExclamationTriangle className="text-3xl text-burgundy" />
            <h2 className="text-2xl font-semibold font-serif text-burgundy">
              Plagiarism Policy
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-burgundy font-sans">
              All submissions are checked using plagiarism detection software
              before the review process.
            </p>
            <div className="border border-hairline flex items-center gap-4 p-4 bg-white rounded-lg">
              <div className="text-center">
                <p className="text-3xl font-semibold text-burgundy">
                  {settings?.plagiarismScore || "20"}%
                </p>
                <p className="text-sm text-muted">Maximum Similarity</p>
              </div>
              <div className="border-l border-line pl-4">
                <p className="text-ink">
                  Manuscripts exceeding this threshold may be rejected or
                  returned for revision. Self-plagiarism is also monitored.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Submission Process */}
        <section className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FaUpload className="text-3xl text-navy" />
            <h2 className="text-2xl font-semibold font-serif text-navy">
              Submission Process
            </h2>
          </div>
          <p className="text-ink font-sans mb-6">
            Online submission through the journal system. Follow these steps:
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-5 sm:p-6 border-2 border-dashed border-line rounded-lg hover:border-navy transition">
              <div className="w-16 h-16 bg-navy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUsers className="text-2xl text-navy" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Step 1</h3>
              <p className="text-muted">Register for an account</p>
            </div>
            <div className="text-center p-5 sm:p-6 border-2 border-dashed border-line rounded-lg hover:border-navy transition">
              <div className="w-16 h-16 bg-navy-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUserTie className="text-2xl text-navy" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Step 2</h3>
              <p className="text-muted">Log in to your dashboard</p>
            </div>
            <div className="text-center p-5 sm:p-6 border-2 border-dashed border-line rounded-lg hover:border-navy transition">
              <div className="w-16 h-16 bg-violet-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUpload className="text-2xl text-violet" />
              </div>
              <h3 className="font-semibold text-navy mb-2">Step 3</h3>
              <p className="text-muted">Submit your manuscript</p>
            </div>
          </div>
        </section>
    </>
  );
}
