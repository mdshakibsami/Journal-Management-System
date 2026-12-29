import { Link } from "react-router-dom";
import { FaArrowLeft, FaExclamationTriangle } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-16">
      <div className="w-full max-w-lg rounded-lg border border-hairline bg-white p-10 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-burgundy-soft">
          <FaExclamationTriangle className="h-6 w-6 text-burgundy" />
        </div>
        <p className="mb-2 font-serif text-6xl font-semibold text-navy tabular-nums">404</p>
        <h1 className="mb-3 font-serif text-2xl font-semibold text-navy">Page Not Found</h1>
        <p className="mb-7 text-sm leading-relaxed text-muted">
          The page you requested does not exist or has been moved. Return to the
          journal homepage to continue browsing.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-hover"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}
