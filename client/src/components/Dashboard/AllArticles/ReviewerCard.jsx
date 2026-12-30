import {
  FaCalendar,
  FaCheckCircle,
  FaClock,
  FaCommentAlt,
  FaDownload,
  FaFileAlt,
  FaLock,
  FaTimes,
  FaTrash,
  FaUser,
} from "react-icons/fa";
import { getDownloadUrl } from "../../../utils/fileUrl";

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const recommendationClasses = {
  accept: "bg-navy-soft text-navy",
  reject: "bg-burgundy-soft text-burgundy",
  minor_revision: "bg-warning-soft text-warning",
  major_revision: "bg-burgundy-soft text-burgundy",
};

function InvitationStatus({ reviewer }) {
  if (reviewer.invitationResponse === "accepted") {
    return (
      <span className="text-sm font-semibold text-navy flex items-center gap-2">
        <span className="w-2 h-2 bg-navy rounded-full" />
        Accepted
      </span>
    );
  }
  if (reviewer.invitationResponse === "rejected") {
    return (
      <span className="text-sm font-semibold text-burgundy flex items-center gap-2">
        <span className="w-2 h-2 bg-burgundy rounded-full" />
        Rejected
      </span>
    );
  }
  if (reviewer.invitationResponse === "expired") {
    return (
      <span className="text-sm font-semibold text-ink flex items-center gap-2">
        <span className="w-2 h-2 bg-muted rounded-full" />
        Expired
      </span>
    );
  }
  return (
    <span className="text-sm font-semibold text-warning flex items-center gap-2">
      <span className="w-2 h-2 bg-warning rounded-full" />
      Pending
    </span>
  );
}

function ReviewStatus({ status }) {
  if (status === "completed") {
    return (
      <span className="text-sm font-semibold text-navy flex items-center gap-2">
        <FaCheckCircle className="text-navy" />
        Completed
      </span>
    );
  }
  if (status === "accepted") {
    return (
      <span className="text-sm font-semibold text-navy flex items-center gap-2">
        <FaClock className="text-navy" />
        Awaiting Review
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="text-sm font-semibold text-burgundy flex items-center gap-2">
        <FaTimes className="text-burgundy" />
        Not Reviewing
      </span>
    );
  }
  return (
    <span className="text-sm font-semibold text-warning flex items-center gap-2">
      <FaClock className="text-warning" />
      Pending Response
    </span>
  );
}

function DeadlineRow({ label, value, overdue, iconClass, overdueClass }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-2 text-sm">
      <FaCalendar className={`${iconClass} w-4 h-4 flex-shrink-0`} />
      <span className="text-ink">
        <span className="font-medium">{label}:</span> {formatDateTime(value)}
      </span>
      {new Date() > new Date(value) && overdue && (
        <span className={`text-xs ${overdueClass} font-semibold`}>
          ({overdue})
        </span>
      )}
    </div>
  );
}

function ReviewContent({ review }) {
  if (!review) return null;
  return (
    <div className="space-y-3 p-4 bg-navy-soft rounded-lg border border-hairline">
      <div className="flex items-center gap-2">
        <FaCheckCircle className="text-navy w-5 h-5" />
        <p className="font-semibold text-navy">Review Submitted</p>
        <span className="text-xs text-muted ml-auto">
          {new Date(review.createdAt).toLocaleString()}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="text-sm font-medium text-ink min-w-fit">
            Recommendation:
          </span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${
              recommendationClasses[review.recommendation] ||
              "bg-burgundy-soft text-burgundy"
            }`}
          >
            {review.recommendation?.replace(/_/g, " ").toUpperCase()}
          </span>
        </div>

        {review.commentsToAuthor && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy">
              <FaCommentAlt className="w-3.5 h-3.5 flex-shrink-0" />
              Comments to Author:
            </p>
            <div className="text-sm text-ink bg-white p-3 rounded border border-hairline">
              {review.commentsToAuthor}
            </div>
          </div>
        )}

        {review.commentsToEditor && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy">
              <FaLock className="w-3.5 h-3.5 flex-shrink-0" />
              Private Comments to Editor:
            </p>
            <div className="text-sm text-ink bg-white p-3 rounded border border-hairline">
              {review.commentsToEditor}
            </div>
          </div>
        )}

        {review.reviewFile && (
          <div className="flex items-center gap-2 text-sm">
            <FaFileAlt className="text-navy flex-shrink-0" />
            <span className="text-ink font-medium">Review File:</span>
            <a
              href={getDownloadUrl(review.reviewFile)}
              download
              className="text-navy hover:text-burgundy underline flex items-center gap-1"
            >
              {review.reviewFile.split("/").pop()}
              <FaDownload className="w-3 h-3" />
            </a>
          </div>
        )}

        {review.updatedAt !== review.createdAt && (
          <div className="text-xs text-muted pt-2 border-t border-hairline">
            Last updated: {new Date(review.updatedAt).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewerResponseState({ reviewer }) {
  if (reviewer.review) return <ReviewContent review={reviewer.review} />;
  if (reviewer.invitationResponse === "rejected") {
    return (
      <div className="p-4 bg-burgundy-soft rounded-lg border border-burgundy-line">
        <p className="text-sm text-burgundy font-medium flex items-center gap-2">
          <FaTimes className="text-burgundy w-5 h-5" />
          Reviewer declined to review this article
        </p>
      </div>
    );
  }
  if (reviewer.invitationResponse === "accepted") {
    return (
      <div className="p-4 bg-navy-soft rounded-lg border border-hairline">
        <p className="text-sm text-navy font-medium flex items-center gap-2">
          <FaClock className="text-navy w-5 h-5" />
          Review accepted - awaiting submission
        </p>
      </div>
    );
  }
  return (
    <div className="p-4 bg-warning-soft rounded-lg border border-warning-line">
      <p className="text-sm text-warning font-medium flex items-center gap-2">
        <FaClock className="text-warning w-5 h-5" />
        Awaiting invitation response
      </p>
    </div>
  );
}

export default function ReviewerCard({ reviewer, onRemove }) {
  const reviewerName =
    reviewer.userId?.name || reviewer.userId?.username || "Unknown";

  return (
    <div className="p-4 bg-white rounded-lg border border-hairline shadow-none hover:shadow-none transition">
      <div className="flex items-start gap-3 mb-4">
        <FaUser className="w-5 h-5 text-navy mt-1 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <p className="font-semibold text-navy text-base">
              {reviewerName}
            </p>
            <span className="text-xs text-muted">
              ({reviewer.userId?.username})
            </span>
          </div>
          {reviewer.userId?.email && (
            <p className="text-sm text-muted mb-2">{reviewer.userId.email}</p>
          )}
          {reviewer.userId?.expertise?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {reviewer.userId.expertise.map((exp) => (
                <span
                  key={exp}
                  className="inline-block px-2 py-0.5 text-xs bg-navy-soft text-navy rounded-full"
                >
                  {exp}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => onRemove(reviewer.userId?._id, reviewerName)}
          title="Remove reviewer"
          className="p-2 text-muted/70 hover:text-burgundy hover:bg-burgundy-soft rounded-md transition flex-shrink-0"
        >
          <FaTrash className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 pb-4 border-b border-hairline">
        <div>
          <p className="text-xs font-medium text-muted mb-1">
            Invitation Status
          </p>
          <div className="flex items-center gap-2">
            <InvitationStatus reviewer={reviewer} />
            {reviewer.respondedAt && (
              <span className="text-xs text-muted ml-auto">
                {new Date(reviewer.respondedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-muted mb-1">Review Status</p>
          <ReviewStatus status={reviewer.status} />
        </div>
      </div>

      {(reviewer.invitationDeadline || reviewer.reviewDeadline) && (
        <div className="space-y-2 mb-4 pb-4 border-b border-hairline">
          <DeadlineRow
            label="Invitation Deadline"
            value={reviewer.invitationDeadline}
            overdue="Passed"
            iconClass="text-burgundy"
            overdueClass="text-burgundy"
          />
          {reviewer.invitationResponse === "accepted" && (
            <DeadlineRow
              label="Review Deadline"
              value={reviewer.reviewDeadline}
              overdue="Overdue"
              iconClass="text-burgundy"
              overdueClass="text-burgundy"
            />
          )}
          {reviewer.assignedAt && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <FaClock className="w-3 h-3 flex-shrink-0" />
              <span>Assigned: {formatDateTime(reviewer.assignedAt)}</span>
            </div>
          )}
        </div>
      )}

      <ReviewerResponseState reviewer={reviewer} />
    </div>
  );
}
