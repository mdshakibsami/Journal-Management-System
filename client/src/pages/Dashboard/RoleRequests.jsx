import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import {
  FaFileAlt,
  FaUser,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaClock,
  FaUserTag,
} from "react-icons/fa";
import { getPendingRoleRequests, handleRoleRequest } from "../../api/admin.api";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import EmptyState from "../../components/Shared/EmptyState";
import { useAlert, useConfirm } from "../../hooks/useModals";

export default function RoleRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [filterRole, setFilterRole] = useState("all");
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const fetchPendingRequests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getPendingRoleRequests();
      const data = response.data?.data;
      setRequests(data?.requests || data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: getApiErrorMessage(error, "Failed to fetch role requests"),
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]);

  const handleApproveReject = async (userId, action) => {
    const isApprove = action === "approve";
    const title = isApprove ? "Approve Role Request?" : "Reject Role Request?";
    showConfirm({
      title,
      message: `Are you sure you want to ${isApprove ? "approve" : "reject"} this role request?`,
      confirmText: isApprove ? "Approve" : "Reject",
      confirmButtonColor: isApprove
        ? "bg-navy hover:bg-navy-hover"
        : "bg-burgundy hover:bg-burgundy-hover",
      input: !isApprove,
      inputLabel: !isApprove ? "Reason for rejection" : "",
      inputPlaceholder: !isApprove ? "Reason for rejection..." : "",
      inputType: !isApprove ? "textarea" : "text",
      inputRequired: !isApprove,
      onConfirm: async (reason) => {
        try {
          setActionLoading((prev) => ({ ...prev, [userId]: true }));
          await handleRoleRequest(userId, action, reason || "");

          showAlert({
            type: "success",
            title: "Success",
            message: `Role request ${
              isApprove ? "approved" : "rejected"
            } successfully!`,
          });

          setRequests((prev) => prev.filter((req) => req.userId._id !== userId));
        } catch (error) {
          const errorMessage = getApiErrorMessage(
            error,
            "Failed to process request",
          );

          showAlert({
            type: "error",
            title: "Error",
            message: errorMessage,
          });
        } finally {
          setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
      },
    });
  };

  const filteredRequests =
    filterRole === "all"
      ? requests
      : requests.filter((req) => req.requestedRole === filterRole);

  const getRoleColor = (role) => {
    const colors = {
      author: "bg-navy-soft text-navy",
      reviewer: "bg-navy-soft text-navy",
      editor: "bg-violet-soft text-violet",
      admin: "bg-burgundy-soft text-burgundy",
    };
    return colors[role] || "bg-paper text-navy";
  };

  return (
    <>
      <div className="p-5 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-navy" />
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">Role Requests</h1>
        </div>
        <p className="text-muted">
          Review and manage user role requests below
        </p>
      </div>

      {/* Filter Section */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setFilterRole("all")}
          className={`px-4 py-2 rounded-md font-medium transition ${
            filterRole === "all"
              ? "bg-navy text-white"
              : "bg-hairline text-navy hover:bg-line"
          }`}
        >
          All Requests ({requests.length})
        </button>
        {["reviewer", "editor"].map((role) => {
          const count = requests.filter(
            (req) => req.requestedRole === role
          ).length;
          return (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-4 py-2 rounded-md font-medium transition capitalize ${
                filterRole === role
                  ? "bg-navy text-white"
                  : "bg-hairline text-navy hover:bg-line"
              }`}
            >
              {role} ({count})
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          icon={FaFileAlt}
          title="No Role Requests"
          description={
            filterRole === "all"
              ? "No pending role requests at the moment."
              : `No pending ${filterRole} role requests.`
          }
        />
      ) : (
        <div className="grid gap-4">
          {filteredRequests.map((request) => (
            <div
              key={request.userId._id}
              className="bg-white border border-hairline rounded-lg p-5 sm:p-6 hover:shadow-none transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* User Info */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-navy flex items-center justify-center text-white font-semibold text-lg">
                      {request.userId.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-navy">
                        {request.userId.name}
                      </h3>
                      <p className="text-sm text-muted">
                        @{request.userId.username}
                      </p>
                      <p className="text-sm text-muted">
                        {request.userId.email}
                      </p>
                    </div>
                  </div>

                  {/* Role Request Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-paper rounded-lg p-3">
                      <div className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">
                        Current Role
                      </div>
                      <div className="flex items-center gap-2">
                        <FaUserTag className="text-muted" />
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(
                            request.userId.role
                          )}`}
                        >
                          {request.userId.role}
                        </span>
                      </div>
                    </div>

                    <div className="bg-paper rounded-lg p-3">
                      <div className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">
                        Requested Role
                      </div>
                      <div className="flex items-center gap-2">
                        <FaUserTag className="text-navy" />
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(
                            request.requestedRole
                          )}`}
                        >
                          {request.requestedRole}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Request Reason */}
                  {request.reason && (
                    <div className="mt-4 bg-navy-soft rounded-lg p-3 border-l-4 border-navy">
                      <div className="text-xs text-muted font-semibold uppercase tracking-wide mb-2">
                        Reason for Request
                      </div>
                      <p className="text-ink">{request.reason}</p>
                    </div>
                  )}

                  {/* Request Date */}
                  <div className="flex items-center gap-2 mt-4 text-sm text-muted">
                    <FaClock className="text-muted/70" />
                    <span>
                      Requested on{" "}
                      {new Date(request.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 ml-4">
                  <button
                    onClick={() =>
                      handleApproveReject(request.userId._id, "approve")
                    }
                    disabled={actionLoading[request.userId._id]}
                    className="flex items-center gap-2 bg-navy hover:bg-navy-hover disabled:bg-hairline text-white px-4 py-2 rounded-md font-medium transition"
                  >
                    {actionLoading[request.userId._id] ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <FaCheckCircle />
                    )}
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      handleApproveReject(request.userId._id, "reject")
                    }
                    disabled={actionLoading[request.userId._id]}
                    className="flex items-center gap-2 bg-burgundy hover:bg-burgundy-hover disabled:bg-hairline text-white px-4 py-2 rounded-md font-medium transition"
                  >
                    {actionLoading[request.userId._id] ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <FaTimesCircle />
                    )}
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      </div>

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        confirmButtonColor={confirmState.confirmButtonColor}
        input={confirmState.input}
        inputLabel={confirmState.inputLabel}
        inputPlaceholder={confirmState.inputPlaceholder}
        inputType={confirmState.inputType}
        inputDefaultValue={confirmState.inputDefaultValue}
        inputRequired={confirmState.inputRequired}
      />
    </>
  );
}
