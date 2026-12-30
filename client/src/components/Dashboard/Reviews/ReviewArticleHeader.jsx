import {
  FaArrowLeft,
  FaFileAlt,
  FaSpinner,
  FaPlusCircle,
  FaEdit,
  FaTimes,
  FaCheckCircle,
} from "react-icons/fa";

export default function ReviewArticleHeader({
  article,
  respondingToInvitation,
  onInvitationResponse,
  onOpenReviewModal,
  onBack,
}) {
  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => onBack()}
          className="flex items-center gap-2 text-navy hover:text-burgundy mb-4 font-medium"
        >
          <FaArrowLeft />
          Back to Review Articles
        </button>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <FaFileAlt className="text-2xl text-navy" />
            <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
              Article Details
            </h1>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {article.invitationResponse === null &&
            article.myReviewStatus === "pending" ? (
              // Show Accept/Reject buttons for pending invitations
              <>
                <button
                  onClick={() => onInvitationResponse("rejected")}
                  disabled={respondingToInvitation}
                  className="flex items-center gap-2 bg-burgundy hover:bg-burgundy-hover disabled:bg-hairline text-white px-6 py-3 rounded-md font-medium transition"
                >
                  {respondingToInvitation ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaTimes />
                  )}
                  Reject Invitation
                </button>
                <button
                  onClick={() => onInvitationResponse("accepted")}
                  disabled={respondingToInvitation}
                  className="flex items-center gap-2 bg-navy hover:bg-navy-hover disabled:bg-hairline text-white px-6 py-3 rounded-md font-medium transition"
                >
                  {respondingToInvitation ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaCheckCircle />
                  )}
                  Accept Invitation
                </button>
              </>
            ) : article.invitationResponse === "accepted" ? (
              // Show Edit/Add Review buttons only if invitation accepted
              article.myReview ? (
                <button
                  onClick={() => onOpenReviewModal(true)}
                  className="flex items-center gap-2 bg-burgundy hover:bg-burgundy-hover text-white px-6 py-3 rounded-md font-medium transition"
                >
                  <FaEdit />
                  Edit Review
                </button>
              ) : (
                <button
                  onClick={() => onOpenReviewModal(false)}
                  className="flex items-center gap-2 bg-navy hover:bg-navy-hover text-white px-6 py-3 rounded-md font-medium transition"
                >
                  <FaPlusCircle />
                  Add Review
                </button>
              )
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
