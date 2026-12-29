import { FaTimes, FaUserPlus } from "react-icons/fa";

export default function RoleRequestModal({
  profile,
  onClose,
  onRequestRole,
}) {
  const hasPendingRequest = profile.roleRequest?.status === "pending";

  return (
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="border border-hairline bg-white rounded-lg shadow-none w-full max-w-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-xl font-semibold text-navy">
            Request Role Change
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-navy-soft rounded-lg"
          >
            <FaTimes className="w-5 h-5 text-muted" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          {hasPendingRequest ? (
            <div className="alert alert-warning">
              <span>
                You already have a pending role request for{" "}
                <strong className="capitalize">
                  {profile.roleRequest.requestedRole}
                </strong>
                . Please wait for admin review.
              </span>
            </div>
          ) : (
            <>
              <p className="text-muted">
                Request additional roles to expand your permissions in the
                Journal Management System.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => onRequestRole("reviewer")}
                  className="btn btn-outline border-burgundy text-navy hover:bg-navy-soft w-full justify-start"
                >
                  <FaUserPlus className="w-4 h-4" />
                  Request Reviewer Role
                </button>
                <button
                  onClick={() => onRequestRole("editor")}
                  className="btn btn-outline border-burgundy text-navy hover:bg-navy-soft w-full justify-start"
                >
                  <FaUserPlus className="w-4 h-4" />
                  Request Editor Role
                </button>
              </div>
            </>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button onClick={onClose} className="btn btn-outline">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
