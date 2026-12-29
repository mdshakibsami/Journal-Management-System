/**
 * Canonical article lifecycle statuses.
 */
export const ARTICLE_STATUS = Object.freeze({
  SUBMITTED: "submitted",
  EDITOR_ASSIGNED: "editor_assigned",
  UNDER_REVIEW: "under_review",
  REVISION_REQUIRED: "revision_required",
  REVISED: "revised",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  PUBLISHED: "published",
});

export const ARTICLE_STATUS_VALUES = Object.freeze(
  Object.values(ARTICLE_STATUS),
);

/**
 * Allowed status transitions. This intentionally preserves the existing
 * workflow, including re-requesting revision and revising an accepted article.
 */
export const ARTICLE_TRANSITIONS = Object.freeze({
  [ARTICLE_STATUS.SUBMITTED]: [
    ARTICLE_STATUS.UNDER_REVIEW,
    ARTICLE_STATUS.REVISION_REQUIRED,
    ARTICLE_STATUS.ACCEPTED,
    ARTICLE_STATUS.REJECTED,
  ],
  [ARTICLE_STATUS.EDITOR_ASSIGNED]: [
    ARTICLE_STATUS.UNDER_REVIEW,
    ARTICLE_STATUS.REVISION_REQUIRED,
    ARTICLE_STATUS.ACCEPTED,
    ARTICLE_STATUS.REJECTED,
  ],
  [ARTICLE_STATUS.UNDER_REVIEW]: [
    ARTICLE_STATUS.REVISION_REQUIRED,
    ARTICLE_STATUS.ACCEPTED,
    ARTICLE_STATUS.REJECTED,
  ],
  [ARTICLE_STATUS.REVISION_REQUIRED]: [
    ARTICLE_STATUS.REVISED,
    ARTICLE_STATUS.REVISION_REQUIRED,
    ARTICLE_STATUS.ACCEPTED,
    ARTICLE_STATUS.REJECTED,
  ],
  [ARTICLE_STATUS.REVISED]: [
    ARTICLE_STATUS.UNDER_REVIEW,
    ARTICLE_STATUS.REVISION_REQUIRED,
    ARTICLE_STATUS.ACCEPTED,
    ARTICLE_STATUS.REJECTED,
  ],
  [ARTICLE_STATUS.ACCEPTED]: [
    ARTICLE_STATUS.PUBLISHED,
    ARTICLE_STATUS.REVISION_REQUIRED,
  ],
  [ARTICLE_STATUS.REJECTED]: [],
  [ARTICLE_STATUS.PUBLISHED]: [],
});

export const ALLOWED_EDIT_STATUSES = Object.freeze([
  ARTICLE_STATUS.SUBMITTED,
  ARTICLE_STATUS.REVISION_REQUIRED,
]);

export const ALLOWED_OWNER_DELETE_STATUSES = Object.freeze([
  ARTICLE_STATUS.SUBMITTED,
]);

export const ALLOWED_REVIEWER_ASSIGNMENT_STATUSES = Object.freeze([
  ARTICLE_STATUS.SUBMITTED,
  ARTICLE_STATUS.REVISED,
]);

/**
 * Check whether an article can move from one status to another.
 * @param {string} from Current article status.
 * @param {string} to Requested next status.
 * @returns {boolean}
 */
export const canTransition = (from, to) =>
  (ARTICLE_TRANSITIONS[from] || []).includes(to);

/**
 * Check whether a status belongs to an allowed status list.
 * @param {string} status Current status.
 * @param {readonly string[]} allowedStatuses Permitted statuses.
 * @returns {boolean}
 */
export const isArticleStatus = (status, allowedStatuses) =>
  allowedStatuses.includes(status);
