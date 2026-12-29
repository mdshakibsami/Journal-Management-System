import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { FaBookAtlas } from "react-icons/fa6";
import { FaCalendarAlt, FaSpinner } from "react-icons/fa";
import { getLatestIssuesForHome } from "../../api/article.api";

export default function JournalsSection() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLatestIssues = async () => {
      try {
        setLoading(true);
        const response = await getLatestIssuesForHome();
        setIssues(response.data.data || []);
      } catch (err) {
        console.error("Failed to fetch latest issues:", err);
        setError("Failed to load issues");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestIssues();
  }, []);

  if (loading) {
    return (
      <section id="journals" className="bg-paper py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <FaSpinner className="text-3xl text-navy animate-spin mx-auto" />
        </div>
      </section>
    );
  }

  if (error || issues.length === 0) {
    return null;
  }

  return (
    <section id="journals" className="bg-paper py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              Recent Volumes
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-navy">
              Latest Volumes
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Browse recently published volumes and issues from the journal archive.
            </p>
          </div>
          <Link
            to="/archives"
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
          >
            View all archives <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {issues.map((issue) => (
            <article
              key={issue._id}
              className="flex flex-col rounded-lg border border-hairline bg-white p-6 transition-colors hover:border-navy"
            >
              <div className="mb-5 flex items-start gap-4">
                <div className="flex h-20 w-14 flex-shrink-0 flex-col items-center justify-center rounded-sm bg-navy text-center text-white">
                  <FaBookAtlas className="mb-1.5 text-lg opacity-80" />
                  <span className="font-serif text-sm font-semibold leading-none">
                    Vol. {issue.volume}
                  </span>
                  <span className="mt-1 text-[10px] uppercase tracking-wider text-white/70">
                    No. {issue.number}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl font-semibold leading-snug text-navy">
                    Volume {issue.volume}, Issue {issue.number}
                  </h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted tabular-nums">
                    <FaCalendarAlt className="text-muted/60 flex-shrink-0" />
                    {issue.year}
                  </p>
                </div>
              </div>

              {issue.description && (
                <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-muted">
                  {issue.description}
                </p>
              )}

              <Link
                to={`/archives/${issue.volume}/${issue.number}`}
                className="mt-auto inline-flex items-center gap-2 border-t border-hairline pt-4 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
              >
                View Articles <FiArrowRight className="w-4 h-4" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
