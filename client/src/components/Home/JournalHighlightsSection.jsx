import { unwrapApiData } from "../../utils/apiResponse.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBalanceScale, FaCheckCircle, FaRegEdit } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { getPublicSettings } from "../../api/settings.api";

const hasValue = (value) => value !== undefined && value !== null && value !== "";

export default function JournalHighlightsSection() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const response = await getPublicSettings();
        if (active) setSettings(unwrapApiData(response, null));
      } catch {
        if (active) setSettings(null);
      }
    };

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const aiScore = settings?.aiScore;
  const plagiarismScore = settings?.plagiarismScore;
  const formatting = settings?.formatting || {};

  const hasAiScore = hasValue(aiScore);
  const hasPlagiarismScore = hasValue(plagiarismScore);

  let integritySummary =
    "Manuscripts are screened for plagiarism and AI-assisted content before entering the peer-review process.";
  if (hasAiScore && hasPlagiarismScore) {
    integritySummary = `Manuscripts are screened with an AI-content threshold of ${aiScore}% and a plagiarism similarity threshold of ${plagiarismScore}%.`;
  } else if (hasPlagiarismScore) {
    integritySummary = `Manuscripts are screened with a plagiarism similarity threshold of ${plagiarismScore}% before peer review.`;
  } else if (hasAiScore) {
    integritySummary = `Manuscripts are screened with an AI-content threshold of ${aiScore}% before peer review.`;
  }

  const formattingParts = [
    hasValue(formatting.font) ? formatting.font : null,
    hasValue(formatting.fontSize) ? `${formatting.fontSize} pt` : null,
    hasValue(formatting.lineSpacing)
      ? `${formatting.lineSpacing} line spacing`
      : null,
    hasValue(formatting.citationStyle) ? formatting.citationStyle : null,
  ].filter(Boolean);

  const formattingSummary =
    formattingParts.length > 0
      ? formattingParts.join(" · ")
      : "Follow the journal’s manuscript structure, citation, and formatting guidelines before submission.";

  const highlights = [
    {
      icon: FaCheckCircle,
      title: "Open-Access Peer Review",
      description:
        "Every manuscript receives rigorous editorial assessment and independent expert review, with transparent workflows from submission to publication.",
      linkLabel: "About the journal",
      linkTo: "/about-journal#journal-overview",
    },
    {
      icon: FaBalanceScale,
      title: "Editorial Integrity",
      description: integritySummary,
      metrics:
        hasAiScore || hasPlagiarismScore
          ? [
              hasAiScore ? `AI threshold: ${aiScore}%` : null,
              hasPlagiarismScore
                ? `Plagiarism threshold: ${plagiarismScore}%`
                : null,
            ].filter(Boolean)
          : [],
      linkLabel: "Editorial policies",
      linkTo: "/about-journal#plagiarism-policy",
    },
    {
      icon: FaRegEdit,
      title: "Author Guidelines & Formatting",
      description: formattingSummary,
      linkLabel: "Author guidelines",
      linkTo: "/about-journal#author-guidelines",
    },
  ];

  return (
    <section className="border-b border-hairline bg-paper py-12 md:py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              About the Journal
            </p>
            <h2 className="font-serif text-2xl font-semibold text-navy md:text-3xl">
              Aims, Scope &amp; Editorial Standards
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            A scholarly forum for rigorous, original research and responsible
            academic publishing.
          </p>
        </div>

        <div className="grid overflow-hidden rounded-lg border border-hairline bg-white md:grid-cols-3 md:divide-x md:divide-hairline">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="p-6 md:p-7">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md border border-hairline bg-paper">
                  <Icon className="h-4 w-4 text-navy" />
                </div>
                <h3 className="font-serif text-xl font-semibold leading-snug text-navy">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>

                {item.metrics?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.metrics.map((metric) => (
                      <span
                        key={metric}
                        className="inline-flex items-center rounded-full border border-info-line bg-info-soft px-2.5 py-1 text-[11px] font-semibold text-info tabular-nums"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                )}

                <Link
                  to={item.linkTo}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
                >
                  {item.linkLabel}
                  <FiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
