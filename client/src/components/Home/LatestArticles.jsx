import { unwrapApiData } from "../../utils/apiResponse.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import {
  FaFileAlt,
  FaFilePdf,
  FaSpinner,
  FaUser,
} from "react-icons/fa";
import { getLatestArticlesForHome, getFileUrl } from "../../api/article.api";
import {
  getLatestCallForPaperPdf,
  getCallForPaperPdfUrl,
} from "../../api/settings.api";

const quickLinks = [
  { label: "Author Guidelines", to: "/about-journal#author-guidelines" },
  { label: "Archives", to: "/archives" },
  { label: "Current Issue", to: "/current-issue" },
  { label: "Editorial Board", to: "/about-journal#editorial-board" },
  { label: "Contact", to: "/contact" },
];

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function LatestArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [latestCfp, setLatestCfp] = useState(null);
  const [loadingCfp, setLoadingCfp] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchLatestArticles = async () => {
      try {
        setLoading(true);
        setError(false);
        const response = await getLatestArticlesForHome();
        if (active) setArticles(response.data.data || []);
      } catch {
        if (active) {
          setArticles([]);
          setError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const fetchLatestCfp = async () => {
      try {
        const response = await getLatestCallForPaperPdf();
        if (active) setLatestCfp(unwrapApiData(response, null));
      } catch {
        if (active) setLatestCfp(null);
      } finally {
        if (active) setLoadingCfp(false);
      }
    };

    fetchLatestArticles();
    fetchLatestCfp();

    return () => {
      active = false;
    };
  }, []);

  const getAuthorNames = (authors) => {
    if (!authors || authors.length === 0) return "Unknown Author";
    return authors
      .map((author) => author.userId?.name || author.name || "Unknown")
      .join(", ");
  };

  const cfpTitle = latestCfp?.originalName
    ? latestCfp.originalName.replace(/\.pdf$/i, "")
    : "Call for Papers";

  return (
    <section className="border-b border-hairline bg-white py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              From the Archive
            </p>
            <h2 className="font-serif text-3xl font-semibold text-navy md:text-4xl">
              Latest Published Articles
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Recent scholarship from our peer-reviewed issues.
            </p>
          </div>
          <Link
            to="/archives"
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
          >
            View all articles <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            {loading ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-hairline bg-white">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <FaSpinner className="h-4 w-4 animate-spin text-navy" />
                  Loading latest articles...
                </div>
              </div>
            ) : error || articles.length === 0 ? (
              <div className="rounded-lg border border-hairline bg-paper px-6 py-12 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-white">
                  <FaFileAlt className="h-5 w-5 text-muted/60" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-navy">
                  No articles published yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  Published articles will appear here as soon as the first issue
                  is released.
                </p>
                <Link
                  to="/archives"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
                >
                  Visit the archives <FiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-hairline bg-white">
                {articles.map((article) => {
                  const detailPath = article.issue
                    ? `/archives/${article.issue.volume}/${article.issue.number}/${article._id}`
                    : "/archives";

                  return (
                    <article
                      key={article._id}
                      className="border-b border-hairline p-5 last:border-b-0 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted tabular-nums">
                        {article.issue && (
                          <span className="text-navy">
                            Vol. {article.issue.volume} · No. {article.issue.number}
                          </span>
                        )}
                        {article.issue?.year && <span>{article.issue.year}</span>}
                        {article.publishedDate && (
                          <span>{formatDate(article.publishedDate)}</span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-navy md:text-2xl">
                        <Link
                          to={detailPath}
                          className="transition-colors hover:text-burgundy"
                        >
                          {article.title}
                        </Link>
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                        <FaUser className="h-3.5 w-3.5 flex-shrink-0 text-muted/60" />
                        <span className="line-clamp-1">
                          {getAuthorNames(article.authors)}
                        </span>
                      </p>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/80">
                        {article.abstract}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
                        <Link
                          to={detailPath}
                          className="inline-flex items-center gap-1.5 text-navy transition-colors hover:text-burgundy"
                        >
                          Details <FiArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {article.manuscriptFile && (
                          <a
                            href={getFileUrl(article.manuscriptFile)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-burgundy transition-colors hover:text-burgundy-hover"
                          >
                            <FaFilePdf className="h-3.5 w-3.5" />
                            PDF
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <nav
                aria-label="Homepage quick navigation"
                className="rounded-lg border border-hairline bg-paper p-6"
              >
                <h3 className="font-serif text-lg font-semibold text-navy">
                  Quick Navigation
                </h3>
                <div className="mt-4 divide-y divide-hairline border-y border-hairline">
                  {quickLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      className="flex items-center justify-between gap-3 py-3 text-sm font-medium text-navy transition-colors hover:text-burgundy"
                    >
                      {link.label}
                      <FiArrowRight className="h-3.5 w-3.5 text-muted/60" />
                    </Link>
                  ))}
                </div>
              </nav>

              <div className="rounded-lg border border-hairline border-t-2 border-t-burgundy bg-white p-6">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-burgundy">
                  Announcement
                </p>
                <h3 className="font-serif text-xl font-semibold text-navy">
                  {loadingCfp ? "Call for Papers" : cfpTitle}
                </h3>

                {loadingCfp ? (
                  <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                    <FaSpinner className="h-3.5 w-3.5 animate-spin text-navy" />
                    Loading call for papers...
                  </div>
                ) : latestCfp?.path ? (
                  <>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      The journal invites original research for upcoming issues.
                      Download the current call for papers for full details.
                    </p>
                    <a
                      href={getCallForPaperPdfUrl(latestCfp.path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-hover"
                    >
                      <FaFilePdf className="h-4 w-4" />
                      Download CFP PDF
                    </a>
                  </>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    The current call for papers will be available here soon.
                    Visit the Call for Papers page for submission information.
                  </p>
                )}

                <Link
                  to="/call-for-paper"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
                >
                  View Call for Papers <FiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
