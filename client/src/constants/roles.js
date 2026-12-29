export const ROLES = Object.freeze({
  AUTHOR: "author",
  REVIEWER: "reviewer",
  EDITOR: "editor",
  ADMIN: "admin",
});

export const EDITOR_OR_ADMIN_ROLES = Object.freeze([
  ROLES.EDITOR,
  ROLES.ADMIN,
]);

export const ADMIN_ROLES = Object.freeze([ROLES.ADMIN]);
export const REVIEWER_ROLES = Object.freeze([ROLES.REVIEWER]);
