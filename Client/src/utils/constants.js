/**
 * Application Constants
 * Central place for all constant values used across the application
 */

// API Base URL - Make sure this matches your backend server
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

// User Roles
export const ROLES = {
  AUTHOR: "author",
  REVIEWER: "reviewer",
  EDITOR: "editor",
  ADMIN: "admin",
};

// Article Status
export const ARTICLE_STATUS = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  REVISION_REQUIRED: "revision_required",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  PUBLISHED: "published",
};

// Article Status Labels (for display)
export const ARTICLE_STATUS_LABELS = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under Review",
  revision_required: "Revision Required",
  accepted: "Accepted",
  rejected: "Rejected",
  published: "Published",
};

// Article Status Colors (for badges)
export const ARTICLE_STATUS_COLORS = {
  draft: "bg-gray-100 text-gray-800",
  submitted: "bg-blue-100 text-blue-800",
  under_review: "bg-yellow-100 text-yellow-800",
  revision_required: "bg-orange-100 text-orange-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  published: "bg-purple-100 text-purple-800",
};

// DOI Status
export const DOI_STATUS = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  NOT_APPLICABLE: "not_applicable",
};

// Review Decision
export const REVIEW_DECISION = {
  ACCEPT: "accept",
  MINOR_REVISION: "minor_revision",
  MAJOR_REVISION: "major_revision",
  REJECT: "reject",
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  LIMIT_OPTIONS: [5, 10, 20, 50],
};

// Local Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  USER: "user",
};

// Route Paths
export const ROUTES = {
  // Public routes
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",

  // Protected routes
  DASHBOARD: "/dashboard",
  PROFILE: "/profile",
  SETTINGS: "/settings",

  // Author routes
  MY_SUBMISSIONS: "/my-submissions",
  SUBMIT_ARTICLE: "/submit-article",
  EDIT_ARTICLE: "/edit-article",

  // Reviewer routes
  REVIEW_ASSIGNMENTS: "/review-assignments",
  SUBMIT_REVIEW: "/submit-review",

  // Editor routes
  MANAGE_ARTICLES: "/manage-articles",
  ASSIGN_REVIEWERS: "/assign-reviewers",

  // Admin routes
  MANAGE_USERS: "/manage-users",
  MANAGE_JOURNALS: "/manage-journals",

  // Shared routes
  JOURNALS: "/journals",
  JOURNAL_DETAILS: "/journals/:id",
  ARTICLES: "/articles",
  ARTICLE_DETAILS: "/articles/:id",
  ARCHIVE: "/archive",
  SEARCH: "/search",
};
