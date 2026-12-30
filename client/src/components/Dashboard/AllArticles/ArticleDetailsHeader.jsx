import { FaArrowLeft, FaBan } from "react-icons/fa";
import StatusBadge from "../../Shared/StatusBadge";
import { ARTICLE_STATUS } from "../../../constants/articleStatus";

export default function ArticleDetailsHeader({
  article,
  onBack,
  onOpenReject,
  onOpenRevision,
  onAccept,
  accepting,
}) {
  const decisionLocked =
    accepting ||
    [
      ARTICLE_STATUS.REJECTED,
      ARTICLE_STATUS.ACCEPTED,
      ARTICLE_STATUS.PUBLISHED,
    ].includes(article.status);

  return (
    <div className="mb-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-muted hover:text-navy transition mb-4"
      >
        <FaArrowLeft />
        <span>Back to All Articles</span>
      </button>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
          Article Details
        </h1>

        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge status={article.status} />

          <button
            onClick={onOpenReject}
            disabled={decisionLocked}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition ${
              decisionLocked
                ? "bg-line text-muted cursor-not-allowed"
                : "bg-burgundy text-white hover:bg-burgundy-hover"
            }`}
          >
            <FaBan />
            Reject
          </button>

          <button
            onClick={onOpenRevision}
            disabled={decisionLocked}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
              decisionLocked
                ? "bg-line text-muted cursor-not-allowed"
                : "bg-burgundy text-white hover:bg-burgundy-hover"
            }`}
          >
            Request Revision
          </button>

          <button
            onClick={onAccept}
            disabled={decisionLocked}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
              decisionLocked
                ? "bg-line text-muted cursor-not-allowed"
                : "bg-navy text-white hover:bg-navy-hover"
            }`}
          >
            {accepting ? "Accepting..." : "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
