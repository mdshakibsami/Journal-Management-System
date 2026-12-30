import { FaUserPlus } from "react-icons/fa";
import BaseModal from "../../../components/Shared/BaseModal";

export default function RoleRequestModal({
  profile,
  onClose,
  onRequestRole,
}) {
  const hasPendingRequest = profile.roleRequest?.status === "pending";

  return (
    <BaseModal
      isOpen
      onClose={onClose}
      title="Request Role Change"
      size="lg"
    >
      <div className="space-y-4">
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
        <div className="flex justify-end gap-3 pt-4 border-t border-hairline">
          <button onClick={onClose} className="btn btn-outline">
            Close
          </button>
        </div>
      </div>
    </BaseModal>
  );
}
