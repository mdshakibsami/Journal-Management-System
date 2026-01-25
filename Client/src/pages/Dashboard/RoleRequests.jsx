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
import Swal from "sweetalert2";
import { getPendingRoleRequests, handleRoleRequest } from "../../api/admin.api";

export default function RoleRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [filterRole, setFilterRole] = useState("all");

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await getPendingRoleRequests();
      setRequests(response.data?.data || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Failed to fetch role requests",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (userId, action) => {
    const isApprove = action === "approve";
    const title = isApprove ? "Approve Role Request?" : "Reject Role Request?";

    const { isConfirmed, value: reason } = await Swal.fire({
      title,
      input: !isApprove ? "text" : undefined,
      inputPlaceholder: !isApprove ? "Reason for rejection..." : undefined,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: isApprove ? "Approve" : "Reject",
      confirmButtonColor: isApprove ? "#10b981" : "#ef4444",
      cancelButtonColor: "#6b7280",
    });

    if (isConfirmed) {
      try {
        setActionLoading((prev) => ({ ...prev, [userId]: true }));
        console.log("Sending request:", { userId, action, reason });

        const response = await handleRoleRequest(userId, action, reason || "");
        console.log("API Response:", response);

        Swal.fire({
          icon: "success",
          title: "Success",
          text: `Role request ${
            isApprove ? "approved" : "rejected"
          } successfully!`,
        });

        // Remove the request from the list
        setRequests((prev) => prev.filter((req) => req.userId._id !== userId));
      } catch (error) {
        console.error("Full error object:", error);
        console.error("Error response:", error.response?.data);

        const errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to process request";

        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage,
        });
      } finally {
        setActionLoading((prev) => ({ ...prev, [userId]: false }));
      }
    }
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
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Role Requests</h1>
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
              ? "bg-blue-600 text-white"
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
                  ? "bg-blue-600 text-white"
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
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="text-4xl text-blue-600 animate-spin" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <FaFileAlt className="text-5xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Role Requests
          </h3>
          <p className="text-gray-500">
            {filterRole === "all"
              ? "No pending role requests at the moment."
              : `No pending ${filterRole} role requests.`}
          </p>
        </div>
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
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
  );
}
