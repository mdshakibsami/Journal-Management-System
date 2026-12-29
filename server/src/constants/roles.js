export const ROLES = Object.freeze({
  AUTHOR: "author",
  REVIEWER: "reviewer",
  EDITOR: "editor",
  ADMIN: "admin",
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));
export const STAFF_ROLES = Object.freeze([ROLES.ADMIN, ROLES.EDITOR]);
export const REQUESTABLE_ROLES = Object.freeze([ROLES.REVIEWER, ROLES.EDITOR]);

export const ROLE_REQUEST_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
});
