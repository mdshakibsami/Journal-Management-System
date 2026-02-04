import React, { useEffect, useState } from "react";
import { getAllUsers, deleteUser } from "../../api/admin.api";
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
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await getAllUsers();
      setUsers(response.data.data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch users",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    showConfirm({
      title: "Delete User?",
      message: `Are you sure you want to delete ${userName}? This action cannot be undone.`,
      confirmText: "Yes, delete",
      confirmButtonColor: "bg-red-600 hover:bg-red-700",
      onConfirm: async () => {
        try {
          await deleteUser(userId);
          showAlert({
            type: "success",
            title: "Deleted!",
            message: `${userName} has been deleted successfully`,
          });
          fetchUsers();
        } catch (error) {
          showAlert({
            type: "error",
            title: "Delete Failed",
            message: error.response?.data?.message || "Failed to delete user",
          });
        }
      },
    });
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: "bg-red-100 text-red-800",
      editor: "bg-purple-100 text-purple-800",
      reviewer: "bg-blue-100 text-blue-800",
      author: "bg-green-100 text-green-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  const filteredUsers = users.filter((user) => {
    const query = searchQuery.toLowerCase();
    return (
      user.name?.toLowerCase().includes(query) ||
      user.username?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">
            Users Management
          </h1>
          <p className="text-gray-600 mt-2">
            Manage all users in the system ({users.length} total)
          </p>
        </div>

        {/* Stats section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {/* Total Users Card */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-gray-100 rounded-lg">
                <FaUser className="text-lg text-gray-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {filteredUsers.length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Total Users</p>
          </div>

          {/* Admins Card */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-red-50 rounded-lg">
                <FaUsers className="text-lg text-red-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {filteredUsers.filter((u) => u.role === "admin").length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Admins</p>
          </div>

          {/* Editors Card */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-purple-50 rounded-lg">
                <FaUsers className="text-lg text-purple-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {filteredUsers.filter((u) => u.role === "editor").length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Editors</p>
          </div>

          {/* Reviewers Card */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-green-50 rounded-lg">
                <FaUsers className="text-lg text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {filteredUsers.filter((u) => u.role === "reviewer").length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Reviewers</p>
          </div>

          {/* Authors Card */}
          <div className="bg-white rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FaUsers className="text-lg text-blue-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {filteredUsers.filter((u) => u.role === "author").length}
            </p>
            <p className="text-sm text-gray-600 font-medium">Authors</p>
          </div>
        </div>
        {/* Search Bar */}
        <div className="mb-6 bg-white rounded-lg border border-gray-200 p-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, username, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center">
                      <FaUser className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">
                        No users found matching your search
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50 transition">
                      {/* User Name */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.profileImage ? (
                            <img
                              src={`${ENV.BACKEND_URL}/${user.profileImage}`}
                              alt={user.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {user.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <FaUser className="w-3 h-3 text-gray-400" />
                          <span>@{user.username}</span>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <FaEnvelope className="w-3 h-3 text-gray-400" />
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
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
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
