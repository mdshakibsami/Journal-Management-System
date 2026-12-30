import { FaUserPlus, FaUsers } from "react-icons/fa";
import ReviewerCard from "./ReviewerCard";

export default function ReviewerList({ reviewers = [], onAssign, onRemove }) {
  return (
    <div className="p-5 sm:p-6 border-b border-hairline">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-navy flex items-center gap-2">
          <FaUsers className="w-5 h-5" />
          Assigned Reviewers
        </h3>
        <button
          onClick={onAssign}
          title="Assign reviewers"
          className="flex items-center gap-2 px-4 py-2 bg-navy text-white rounded-md hover:bg-navy-hover transition"
        >
          <FaUserPlus className="w-4 h-4" />
          <span>Assign Reviewers</span>
        </button>
      </div>

      {reviewers.length > 0 ? (
        <div className="space-y-4">
          {reviewers.map((reviewer, index) => (
            <ReviewerCard
              key={reviewer.userId?._id || index}
              reviewer={reviewer}
              onRemove={onRemove}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-6 bg-paper rounded-lg border border-hairline">
          <FaUsers className="w-8 h-8 text-muted/70 mx-auto mb-2" />
          <p className="text-muted">No reviewers assigned yet</p>
        </div>
      )}
    </div>
  );
}
