import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { getAllUsers, deleteUser, getFileUrl } from "../../api/admin.api";
import {
  FaUser,
  FaTrash,
  FaSearch,
  FaEnvelope,
  FaUserTag,
  FaUsers,
} from "react-icons/fa";
import { ENV } from "../../utils/env";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert, useConfirm } from "../../hooks/useModals";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
  });
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const fetchUsers = useCallback(
    async (pageNumber = 1, limitNumber = 10, search = "") => {
      setLoading(true);
      try {
        const response = await getAllUsers({
          page: pageNumber,
          limit: limitNumber,
          search,
        });
        const data = response.data.data || {};
        setUsers(data.users || []);
        setPagination(data.pagination || { total: 0, pages: 1 });
      } catch (error) {
        showAlert({
          type: "error",
          title: "Error",
          message: getApiErrorMessage(error, "Failed to fetch users"),
        });
      } finally {
        setLoading(false);
      }
    },
    [showAlert],
  );

  useEffect(() => {
    fetchUsers(page, limit, appliedSearch);
  }, [fetchUsers, page, limit, appliedSearch]);

  const handleSearch = () => {
    setPage(1);
    setAppliedSearch(searchQuery);
    if (page === 1 && appliedSearch === searchQuery) {
      fetchUsers(1, limit, searchQuery);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    showConfirm({
      title: "Delete User?",
      message: `Are you sure you want to delete ${userName}? This action cannot be undone.`,
      confirmText: "Yes, delete",
      confirmButtonColor: "bg-burgundy hover:bg-burgundy-hover",
      onConfirm: async () => {
        try {
          await deleteUser(userId);
          showAlert({
            type: "success",
            title: "Deleted!",
            message: `${userName} has been deleted successfully`,
          });
          fetchUsers(page, limit, appliedSearch);
        } catch (error) {
          showAlert({
            type: "error",
            title: "Delete Failed",
            message: getApiErrorMessage(error, "Failed to delete user"),
          });
        }
      },
    });
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: "bg-burgundy-soft text-burgundy",
      editor: "bg-violet-soft text-violet",
      reviewer: "bg-navy-soft text-navy",
      author: "bg-navy-soft text-navy",
    };
    return colors[role] || "bg-paper text-navy";
  };

  const filteredUsers = users;

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="p-5 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
            Users Management
          </h1>
          <p className="text-muted mt-2">
            Manage all users in the system ({pagination.total} total)
          </p>
        </div>

        {/* Stats section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {/* Total Users Card */}
          <div className="bg-white rounded-lg p-5 sm:p-6 border border-hairline hover:border-line transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-paper rounded-lg">
                <FaUser className="text-lg text-muted" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-navy mb-1">
              {filteredUsers.length}
            </p>
            <p className="text-sm text-muted font-medium">Total Users</p>
          </div>

          {/* Admins Card */}
          <div className="bg-white rounded-lg p-5 sm:p-6 border border-hairline hover:border-line transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-burgundy-soft rounded-lg">
                <FaUsers className="text-lg text-burgundy" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-navy mb-1">
              {filteredUsers.filter((u) => u.role === "admin").length}
            </p>
            <p className="text-sm text-muted font-medium">Admins</p>
          </div>

          {/* Editors Card */}
          <div className="bg-white rounded-lg p-5 sm:p-6 border border-hairline hover:border-line transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-violet-soft rounded-lg">
                <FaUsers className="text-lg text-violet" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-navy mb-1">
              {filteredUsers.filter((u) => u.role === "editor").length}
            </p>
            <p className="text-sm text-muted font-medium">Editors</p>
          </div>

          {/* Reviewers Card */}
          <div className="bg-white rounded-lg p-5 sm:p-6 border border-hairline hover:border-line transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-navy-soft rounded-lg">
                <FaUsers className="text-lg text-navy" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-navy mb-1">
              {filteredUsers.filter((u) => u.role === "reviewer").length}
            </p>
            <p className="text-sm text-muted font-medium">Reviewers</p>
          </div>

          {/* Authors Card */}
          <div className="bg-white rounded-lg p-5 sm:p-6 border border-hairline hover:border-line transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-navy-soft rounded-lg">
                <FaUsers className="text-lg text-navy" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-navy mb-1">
              {filteredUsers.filter((u) => u.role === "author").length}
            </p>
            <p className="text-sm text-muted font-medium">Authors</p>
          </div>
        </div>
        {/* Search Bar */}
        <div className="mb-6 bg-white rounded-lg border border-hairline p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name, username, email, or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                className="w-full pl-10 pr-4 py-2.5 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-5 py-2.5 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition"
            >
              Search
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-none border border-hairline overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead className="bg-paper border-b border-hairline">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Role
                  </th>
                  <th className="px-6 py-3 text-center text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-hairline">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">
                      <FaUser className="w-12 h-12 text-muted/40 mx-auto mb-2" />
                      <p className="text-muted">
                        No users found matching your search
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-paper transition">
                      {/* User Name */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.profileImage ? (
                            <img
                              src={getFileUrl(user.profileImage)}
                              alt={user.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-hairline"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-navy rounded-full flex items-center justify-center text-white font-semibold">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-navy">
                              {user.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-ink">
                          <FaUser className="w-3 h-3 text-muted/70" />
                          <span>@{user.username}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-muted">
                          <FaEnvelope className="w-3 h-3 text-muted/70" />
                          <span>{user.email}</span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(
                            user.role,
                          )}`}
                        >
                          <FaUserTag className="w-3 h-3" />
                          {user.role?.charAt(0).toUpperCase() +
                            user.role?.slice(1)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          {/* Delete User */}
                          <button
                            onClick={() =>
                              handleDeleteUser(user._id, user.name)
                            }
                            title="Delete user"
                            className="p-2 text-muted/70 hover:text-burgundy hover:bg-burgundy-soft rounded-md transition"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-hairline bg-paper">
              <div className="text-sm text-muted">
                Page {page} of {pagination.pages}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-3 py-2 rounded-md border border-line text-ink bg-white hover:bg-navy-soft disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(p + 1, pagination.pages))
                  }
                  disabled={page === pagination.pages}
                  className="px-3 py-2 rounded-md border border-line text-ink bg-white hover:bg-navy-soft disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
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
      />
    </>
  );
}
