/**
 * Admin Dashboard
 * Dashboard view for administrators with system-wide statistics
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiUserGroup,
  HiDocumentText,
  HiCollection,
  HiShieldCheck,
  HiTrendingUp,
} from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
import { formatDate, capitalizeWords } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getDashboardStats, getPendingRoleRequests } from '../../services/adminService';

/**
 * Stat Card Component
 */
const StatCard = ({ icon: Icon, label, value, color, link, trend }) => (
  <Link to={link || "#"}>
    <Card className="flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div className="flex-1">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
      {trend && (
        <div className="flex items-center text-green-600">
          <HiTrendingUp className="h-4 w-4 mr-1" />
          <span className="text-sm">{trend}</span>
        </div>
      )}
    </Card>
  </Link>
);

/**
 * AdminDashboard Component
 */
const AdminDashboard = () => {
  const [roleRequests, setRoleRequests] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalArticles: 0,
    totalJournals: 0,
    pendingRequests: 0,
  });

  // Fetch admin dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API calls when backend is ready
        // const [statsResponse, requestsResponse] = await Promise.all([
        //   getDashboardStats(),
        //   getPendingRoleRequests()
        // ]);

        // Mock data for development
        setStats({
          totalUsers: 156,
          totalArticles: 342,
          totalJournals: 8,
          pendingRequests: 3,
        });

        setRoleRequests([
          {
            _id: "1",
            userId: "u1",
            userName: "Dr. Alice Brown",
            userEmail: "alice.brown@university.edu",
            requestedRole: "reviewer",
            status: "pending",
            requestedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            _id: "2",
            userId: "u2",
            userName: "Prof. Bob Wilson",
            userEmail: "bob.wilson@research.org",
            requestedRole: "editor",
            status: "pending",
            requestedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);

        setRecentUsers([
          {
            _id: "1",
            name: "John Doe",
            email: "john@example.com",
            role: "author",
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            _id: "2",
            name: "Jane Smith",
            email: "jane@university.edu",
            role: "author",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            _id: "3",
            name: "Mike Johnson",
            email: "mike@research.org",
            role: "reviewer",
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
        ]);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={HiUserGroup}
          label="Total Users"
          value={stats.totalUsers}
          color="bg-blue-500"
          link={ROUTES.MANAGE_USERS}
          trend="+12%"
        />
        <StatCard
          icon={HiDocumentText}
          label="Total Articles"
          value={stats.totalArticles}
          color="bg-green-500"
          link={ROUTES.MANAGE_ARTICLES}
          trend="+8%"
        />
        <StatCard
          icon={HiCollection}
          label="Journals"
          value={stats.totalJournals}
          color="bg-purple-500"
          link={ROUTES.MANAGE_JOURNALS}
        />
        <StatCard
          icon={HiShieldCheck}
          label="Pending Requests"
          value={stats.pendingRequests}
          color="bg-orange-500"
          link={`${ROUTES.MANAGE_USERS}?tab=requests`}
        />
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <div className="flex flex-wrap gap-3">
          <Link to={ROUTES.MANAGE_USERS}>
            <Button variant="primary">
              <HiUserGroup className="h-5 w-5 mr-2" />
              Manage Users
            </Button>
          </Link>
          <Link to={ROUTES.MANAGE_JOURNALS}>
            <Button variant="outline">
              <HiCollection className="h-5 w-5 mr-2" />
              Manage Journals
            </Button>
          </Link>
          <Link to={ROUTES.MANAGE_ARTICLES}>
            <Button variant="outline">
              <HiDocumentText className="h-5 w-5 mr-2" />
              Manage Articles
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Role Requests */}
        <Card
          title="Pending Role Requests"
          headerAction={
            <Link to={`${ROUTES.MANAGE_USERS}?tab=requests`}>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          }
        >
          {isLoading ? (
            <div className="py-8">
              <Spinner />
            </div>
          ) : roleRequests.length === 0 ? (
            <EmptyState
              title="No pending requests"
              description="There are no role upgrade requests to review."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {roleRequests.map((request) => (
                <div key={request._id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {request.userName}
                      </p>
                      <p className="text-xs text-gray-500">
                        Requesting:{" "}
                        <Badge variant="info" size="sm">
                          {capitalizeWords(request.requestedRole)}
                        </Badge>
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(request.requestedAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="success" size="sm">
                        Approve
                      </Button>
                      <Button variant="danger" size="sm">
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Registrations */}
        <Card
          title="Recent Registrations"
          headerAction={
            <Link to={ROUTES.MANAGE_USERS}>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </Link>
          }
        >
          {isLoading ? (
            <div className="py-8">
              <Spinner />
            </div>
          ) : recentUsers.length === 0 ? (
            <EmptyState
              title="No recent users"
              description="No new users have registered recently."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {recentUsers.map((user) => (
                <div
                  key={user._id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="default" size="sm" rounded>
                      {capitalizeWords(user.role)}
                    </Badge>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* System Health / Activity */}
      <Card title="System Overview">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">24</p>
            <p className="text-sm text-gray-500">Active Today</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">12</p>
            <p className="text-sm text-gray-500">New This Week</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">45</p>
            <p className="text-sm text-gray-500">Published Articles</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">89%</p>
            <p className="text-sm text-gray-500">Acceptance Rate</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
