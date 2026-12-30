import { FaCalendar, FaDownload, FaFileAlt, FaUser } from "react-icons/fa";
import { getDownloadUrl } from "../../../utils/fileUrl";

export default function ArticleOverview({ article, manuscriptUrl }) {
  const formattedDate = new Date(article.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-white rounded-lg shadow-none border border-hairline overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-hairline">
        <h2 className="text-2xl font-semibold text-navy mb-4">
          {article.title}
        </h2>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          <div className="flex items-center gap-2">
            <FaCalendar className="w-4 h-4" />
            <span>Created: {formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <FaFileAlt className="w-4 h-4" />
            <span>Version {article.version}</span>
          </div>
          {article.owner?.userId && (
            <div className="flex items-center gap-2">
              <FaUser className="w-4 h-4" />
              <span>{article.owner.userId.username}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 border-b border-hairline">
        <h3 className="text-lg font-semibold text-navy mb-3">Abstract</h3>
        <p className="text-ink leading-relaxed">{article.abstract}</p>
      </div>

      {article.keywords?.length > 0 && (
        <div className="p-5 sm:p-6 border-b border-hairline">
          <h3 className="text-lg font-semibold text-navy mb-3">Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {article.keywords.map((keyword, index) => (
              <span
                key={`${keyword}-${index}`}
                className="px-3 py-1 bg-paper text-ink rounded-full text-sm"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {manuscriptUrl && (
        <div className="p-5 sm:p-6">
          <h3 className="text-lg font-semibold text-navy mb-3">
            Manuscript
          </h3>
          <a
            href={getDownloadUrl(manuscriptUrl)}
            download
            className="inline-flex items-center gap-2 px-4 py-2 bg-navy text-white rounded-md hover:bg-navy-hover transition"
          >
            <FaDownload />
            <span>Download Manuscript PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
