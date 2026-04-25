import { useState, useEffect } from "react";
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

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await getPendingRoleRequests();
      setRequests(response.data?.data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch role requests",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (userId, action) => {
    const isApprove = action === "approve";
    const title = isApprove ? "Approve Role Request?" : "Reject Role Request?";
    showConfirm({
      title,
      message: `Are you sure you want to ${isApprove ? "approve" : "reject"} this role request?`,
      confirmText: isApprove ? "Approve" : "Reject",
      confirmButtonColor: isApprove
        ? "bg-green-600 hover:bg-green-700"
        : "bg-red-600 hover:bg-red-700",
      input: !isApprove,
      inputLabel: !isApprove ? "Reason for rejection" : "",
      inputPlaceholder: !isApprove ? "Reason for rejection..." : "",
      inputType: !isApprove ? "textarea" : "text",
      inputRequired: !isApprove,
      onConfirm: async (reason) => {
        try {
          setActionLoading((prev) => ({ ...prev, [userId]: true }));
          const response = await handleRoleRequest(userId, action, reason || "");
          console.log("API Response:", response);

          showAlert({
            type: "success",
            title: "Success",
            message: `Role request ${
              isApprove ? "approved" : "rejected"
            } successfully!`,
          });

          setRequests((prev) => prev.filter((req) => req.userId._id !== userId));
        } catch (error) {
          console.error("Full error object:", error);
          console.error("Error response:", error.response?.data);

          const errorMessage =
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "Failed to process request";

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
      author: "bg-green-100 text-green-800",
      reviewer: "bg-blue-100 text-blue-800",
      editor: "bg-purple-100 text-purple-800",
      admin: "bg-red-100 text-red-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  return (
    <>
      <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-green-600" />
          <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">Role Requests</h1>
        </div>
        <p className="text-gray-600">
          Review and manage user role requests below
        </p>
      </div>

      {/* Filter Section */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setFilterRole("all")}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filterRole === "all"
              ? "bg-green-600 text-white"
              : "bg-gray-200 text-gray-800 hover:bg-gray-300"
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
              className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                filterRole === role
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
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
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* User Info */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold text-lg">
                      {request.userId.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {request.userId.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        @{request.userId.username}
                      </p>
                      <p className="text-sm text-gray-600">
                        {request.userId.email}
                      </p>
                    </div>
                  </div>

                  {/* Role Request Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">
                        Current Role
                      </div>
                      <div className="flex items-center gap-2">
                        <FaUserTag className="text-gray-500" />
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(
                            request.userId.role
                          )}`}
                        >
                          {request.userId.role}
                        </span>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">
                        Requested Role
                      </div>
                      <div className="flex items-center gap-2">
                        <FaUserTag className="text-blue-500" />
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
                    <div className="mt-4 bg-blue-50 rounded-lg p-3 border-l-4 border-blue-500">
                      <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-2">
                        Reason for Request
                      </div>
                      <p className="text-gray-700">{request.reason}</p>
                    </div>
                  )}

                  {/* Request Date */}
                  <div className="flex items-center gap-2 mt-4 text-sm text-gray-600">
                    <FaClock className="text-gray-400" />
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
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white px-4 py-2 rounded-lg font-medium transition"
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
                    className="flex items-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white px-4 py-2 rounded-lg font-medium transition"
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
