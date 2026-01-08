/**
 * User Management Page
 * Admin page for managing system users
 */

import { useState, useEffect } from "react";
import {
  HiUsers,
  HiUserAdd,
  HiPencil,
  HiTrash,
  HiSearch,
  HiBadgeCheck,
} from "react-icons/hi";
import toast from "react-hot-toast";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
  SearchInput,
  Select,
  Pagination,
  Modal,
  Input,
  ConfirmModal,
  Avatar,
} from "../../components/common";
import { ROLES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getAllUsers, updateUserRole, deleteUser } from '../../services/adminService';

/**
 * UserManagementPage Component
 */
const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Edit role modal
  const [editModal, setEditModal] = useState({ show: false, user: null });
  const [newRole, setNewRole] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete modal
  const [deleteModal, setDeleteModal] = useState({ show: false, user: null });
  const [isDeleting, setIsDeleting] = useState(false);

  // Role options
  const roleOptions = [
    { value: "", label: "All Roles" },
    { value: ROLES.AUTHOR, label: "Author" },
    { value: ROLES.REVIEWER, label: "Reviewer" },
    { value: ROLES.EDITOR, label: "Editor" },
    { value: ROLES.ADMIN, label: "Admin" },
  ];

  // Get role badge variant
  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case ROLES.ADMIN:
        return "danger";
      case ROLES.EDITOR:
        return "purple";
      case ROLES.REVIEWER:
        return "primary";
      default:
        return "default";
    }
  };

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);

        // TODO: Replace with actual API call
        // const response = await getAllUsers({
        //   page: currentPage,
        //   search: searchQuery,
        //   role: roleFilter,
        // });
        // setUsers(response.data.users);
        // setTotalPages(response.data.totalPages);

        // Mock data
        const mockUsers = [
          {
            _id: "1",
            fullName: "Dr. John Smith",
            email: "john.smith@uni.edu",
            username: "johnsmith",
            role: ROLES.ADMIN,
            affiliation: "Computer Science Department",
            createdAt: "2024-01-15",
            isActive: true,
          },
          {
            _id: "2",
            fullName: "Prof. Sarah Johnson",
            email: "sarah.j@uni.edu",
            username: "sarahj",
            role: ROLES.EDITOR,
            affiliation: "Medical Sciences",
            createdAt: "2024-03-20",
            isActive: true,
          },
          {
            _id: "3",
            fullName: "Dr. Michael Chen",
            email: "m.chen@uni.edu",
            username: "mchen",
            role: ROLES.REVIEWER,
            affiliation: "Environmental Studies",
            createdAt: "2024-06-10",
            isActive: true,
          },
          {
            _id: "4",
            fullName: "Alice Wilson",
            email: "alice.w@uni.edu",
            username: "alicew",
            role: ROLES.AUTHOR,
            affiliation: "Physics Department",
            createdAt: "2025-01-05",
            isActive: true,
          },
          {
            _id: "5",
            fullName: "Bob Anderson",
            email: "bob.a@uni.edu",
            username: "banda",
            role: ROLES.AUTHOR,
            affiliation: "Chemistry Department",
            createdAt: "2025-01-08",
            isActive: false,
          },
        ];

        // Apply filters
        let filtered = mockUsers;
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (u) =>
              u.fullName.toLowerCase().includes(query) ||
              u.email.toLowerCase().includes(query) ||
              u.username.toLowerCase().includes(query)
          );
        }
        if (roleFilter) {
          filtered = filtered.filter((u) => u.role === roleFilter);
        }

        setUsers(filtered);
        setTotalPages(1);
      } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, searchQuery, roleFilter]);

  // Handle role update
  const handleUpdateRole = async () => {
    if (!newRole) {
      toast.error("Please select a role");
      return;
    }

    try {
      setIsUpdating(true);

      // TODO: Replace with actual API call
      // await updateUserRole(editModal.user._id, newRole);

      await new Promise((resolve) => setTimeout(resolve, 500));

      setUsers((prev) =>
        prev.map((u) =>
          u._id === editModal.user._id ? { ...u, role: newRole } : u
        )
      );

      toast.success("User role updated successfully");
      setEditModal({ show: false, user: null });
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update role");
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    try {
      setIsDeleting(true);

      // TODO: Replace with actual API call
      // await deleteUser(deleteModal.user._id);

      await new Promise((resolve) => setTimeout(resolve, 500));

      setUsers((prev) => prev.filter((u) => u._id !== deleteModal.user._id));

      toast.success("User deleted successfully");
      setDeleteModal({ show: false, user: null });
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            User Management
          </h1>
          <p className="text-gray-600">
            Manage user accounts, roles, and permissions.
          </p>
        </div>
        <Button variant="primary" className="mt-4 sm:mt-0" disabled>
          <HiUserAdd className="h-5 w-5 mr-2" />
          Add User (Coming Soon)
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold text-gray-900">{users.length}</p>
          <p className="text-sm text-gray-500">Total Users</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-blue-600">
            {users.filter((u) => u.role === ROLES.AUTHOR).length}
          </p>
          <p className="text-sm text-gray-500">Authors</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-purple-600">
            {users.filter((u) => u.role === ROLES.REVIEWER).length}
          </p>
          <p className="text-sm text-gray-500">Reviewers</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-green-600">
            {
              users.filter(
                (u) => u.role === ROLES.EDITOR || u.role === ROLES.ADMIN
              ).length
            }
          </p>
          <p className="text-sm text-gray-500">Staff</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery("")}
            placeholder="Search by name, email, or username..."
            className="flex-1"
          />
          <Select
            options={roleOptions}
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="sm:w-48"
          />
        </div>
      </Card>

      {/* Users Table */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={HiUsers}
          title="No users found"
          description="No users match your search criteria."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Affiliation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Avatar name={user.fullName} size="sm" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {user.fullName}
                          </p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.affiliation || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={user.isActive ? "success" : "danger"}
                        size="sm"
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditModal({ show: true, user });
                            setNewRole(user.role);
                          }}
                        >
                          <HiPencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteModal({ show: true, user })}
                          className="text-red-600 hover:text-red-700"
                          disabled={user.role === ROLES.ADMIN}
                        >
                          <HiTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {!isLoading && users.length > 0 && totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Edit Role Modal */}
      <Modal
        isOpen={editModal.show}
        onClose={() => setEditModal({ show: false, user: null })}
        title="Edit User Role"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Avatar name={editModal.user?.fullName} size="md" />
            <div>
              <p className="font-medium text-gray-900">
                {editModal.user?.fullName}
              </p>
              <p className="text-sm text-gray-500">{editModal.user?.email}</p>
            </div>
          </div>

          <Select
            label="Role"
            options={[
              { value: ROLES.AUTHOR, label: "Author" },
              { value: ROLES.REVIEWER, label: "Reviewer" },
              { value: ROLES.EDITOR, label: "Editor" },
              { value: ROLES.ADMIN, label: "Admin" },
            ]}
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setEditModal({ show: false, user: null })}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpdateRole}
              isLoading={isUpdating}
            >
              <HiBadgeCheck className="h-5 w-5 mr-2" />
              Update Role
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, user: null })}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteModal.user?.fullName}"? This action cannot be undone.`}
        confirmText="Delete User"
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default UserManagementPage;
