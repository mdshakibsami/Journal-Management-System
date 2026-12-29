import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaFileAlt,
  FaSpinner,
} from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { getLatestIssue } from "../../api/article.api";

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function HeroSection({ title, description }) {
  const [latestIssue, setLatestIssue] = useState(null);
  const [loadingIssue, setLoadingIssue] = useState(true);

  useEffect(() => {
    let active = true;

    const loadIssue = async () => {
      try {
        const response = await getLatestIssue();
        if (active) {
          setLatestIssue(response.data?.data || null);
        }
      } catch {
        if (active) setLatestIssue(null);
      } finally {
        if (active) setLoadingIssue(false);
      }
    };

    loadIssue();
    return () => {
      active = false;
    };
  }, []);

  const heroTitle =
    title || "Advancing Research and Scholarly Excellence";
  const heroDescription =
    description ||
    "A peer-reviewed international journal publishing rigorous research across the sciences, social sciences, and humanities.";

  return (
    <section className="border-b border-hairline bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:py-16 lg:grid-cols-[1.35fr_1fr] lg:gap-14 lg:py-20">
        <div>
          <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
            <span className="h-px w-8 bg-burgundy" aria-hidden="true" />
            Journal of Nazrul University
          </div>

          <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-navy sm:text-5xl lg:text-6xl">
            {heroTitle}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {heroDescription}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/dashboard/articles"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-hover"
            >
              Submit Manuscript
              <FiArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/current-issue"
              className="inline-flex items-center justify-center rounded-md border border-navy px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy-soft"
            >
              Current Issue
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-t border-hairline pt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            <span>Peer-Reviewed Research</span>
            <span>International Readership</span>
            <span>Open Scholarly Archive</span>
          </div>
        </div>

        <aside className="rounded-lg border border-hairline border-t-2 border-t-burgundy bg-paper p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-burgundy">
              Current Issue Spotlight
            </span>
            <FaBookOpen className="h-4 w-4 text-muted/60" />
          </div>

          {loadingIssue ? (
            <div className="flex min-h-[210px] items-center justify-center">
              <div className="flex items-center gap-2 text-sm text-muted">
                <FaSpinner className="h-4 w-4 animate-spin text-navy" />
                Loading current issue...
              </div>
            </div>
          ) : latestIssue ? (
            <>
              <p className="font-serif text-3xl font-semibold leading-tight text-navy">
                Volume {latestIssue.volume}, Issue {latestIssue.number}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted tabular-nums">
                <span className="font-medium text-navy">{latestIssue.year}</span>
                {latestIssue.publishedDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <FaCalendarAlt className="h-3.5 w-3.5 text-muted/60" />
                    Published {formatDate(latestIssue.publishedDate)}
                  </span>
                )}
              </div>

              {latestIssue.description ? (
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink/80">
                  {latestIssue.description}
                </p>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Explore the latest peer-reviewed scholarship published in this
                  issue.
                </p>
              )}

              <Link
                to="/current-issue"
                className="mt-6 inline-flex w-full items-center justify-between rounded-md border border-navy bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
              >
                Browse Current Issue
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <div className="min-h-[210px]">
              <p className="font-serif text-2xl font-semibold leading-snug text-navy">
                The next issue is currently in preparation.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Browse the archive for previously published volumes while the
                upcoming issue is being finalized.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <span className="inline-flex items-center gap-2 text-xs text-muted">
              <FaFileAlt className="h-3.5 w-3.5 text-muted/60" />
              Call for Papers
            </span>
            <Link
              to="/call-for-paper"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
            >
              View Call <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
