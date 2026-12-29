import { unwrapApiData } from "../../utils/apiResponse.js";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { FaFilePdf } from "react-icons/fa";
import {
  getLatestCallForPaperPdf,
  getCallForPaperPdfUrl,
} from "../../api/settings.api";

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function CallToActionBand() {
  const [latestCfp, setLatestCfp] = useState(null);
  const [loadingCfp, setLoadingCfp] = useState(true);

  useEffect(() => {
    let active = true;

    const loadCfp = async () => {
      try {
        const response = await getLatestCallForPaperPdf();
        if (active) setLatestCfp(unwrapApiData(response, null));
      } catch {
        if (active) setLatestCfp(null);
      } finally {
        if (active) setLoadingCfp(false);
      }
    };

    loadCfp();
    return () => {
      active = false;
    };
  }, []);

  const cfpName = latestCfp?.originalName
    ? latestCfp.originalName.replace(/\.pdf$/i, "")
    : "Call for Papers";

  return (
    <section className="border-t border-hairline bg-paper py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid overflow-hidden rounded-lg border border-hairline bg-white lg:grid-cols-2">
          <div className="border-b border-hairline p-7 md:p-10 lg:border-b-0 lg:border-r">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              Call for Papers
            </p>
            <h2 className="max-w-lg font-serif text-3xl font-semibold leading-tight text-navy">
              Share rigorous research with an international readership.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              The journal invites original research articles, review essays, and
              scholarly perspectives across the sciences, social sciences, and
              humanities for upcoming issues.
            </p>

            <div className="mt-7 rounded-md border border-hairline bg-paper p-4">
              {loadingCfp ? (
                <p className="text-sm text-muted">Loading current call for papers...</p>
              ) : latestCfp?.path ? (
                <>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md border border-hairline bg-white">
                      <FaFilePdf className="h-4 w-4 text-burgundy" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-lg font-semibold leading-snug text-navy">
                        {cfpName}
                      </p>
                      {latestCfp.uploadedAt && (
                        <p className="mt-1 text-xs text-muted tabular-nums">
                          Posted {formatDate(latestCfp.uploadedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  <a
                    href={getCallForPaperPdfUrl(latestCfp.path)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-navy bg-white px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
                  >
                    Download Call for Papers <FaFilePdf className="h-3.5 w-3.5" />
                  </a>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-muted">
                  The next call for papers is being prepared. Visit the Call for
                  Papers page for current submission information.
                </p>
              )}
            </div>

            <Link
              to="/call-for-paper"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-burgundy"
            >
              View Call for Papers <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col justify-center p-7 md:p-10">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy">
              Publish with Us
            </p>
            <h2 className="max-w-lg font-serif text-3xl font-semibold leading-tight text-navy">
              Submit your manuscript or join our reviewer community.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              Use the editorial workspace to prepare a submission, follow peer
              review, or contribute your expertise as a reviewer.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/dashboard/articles"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-navy px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-hover"
              >
                Submit Manuscript
                <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-md border border-navy px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy-soft"
              >
                Join as Reviewer
              </Link>
            </div>

            <p className="mt-5 text-sm text-muted">
              Already have an account?{" "}
              <Link
                to="/auth/login"
                className="font-semibold text-navy transition-colors hover:text-burgundy"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
