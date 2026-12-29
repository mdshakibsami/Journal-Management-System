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

export const ARTICLE_STATUS_LABELS = Object.freeze({
  [ARTICLE_STATUS.SUBMITTED]: "Submitted",
  [ARTICLE_STATUS.EDITOR_ASSIGNED]: "Editor Assigned",
  [ARTICLE_STATUS.UNDER_REVIEW]: "Under Review",
  [ARTICLE_STATUS.REVISION_REQUIRED]: "Revision Required",
  [ARTICLE_STATUS.REVISED]: "Revised",
  [ARTICLE_STATUS.ACCEPTED]: "Accepted",
  [ARTICLE_STATUS.REJECTED]: "Rejected",
  [ARTICLE_STATUS.PUBLISHED]: "Published",
});

export const ARTICLE_STATUS_STYLES = Object.freeze({
  [ARTICLE_STATUS.SUBMITTED]: "border-line bg-paper text-navy",
  [ARTICLE_STATUS.EDITOR_ASSIGNED]: "border-violet-line bg-violet-soft text-violet",
  [ARTICLE_STATUS.UNDER_REVIEW]: "border-warning-line bg-warning-soft text-warning",
  [ARTICLE_STATUS.REVISION_REQUIRED]:
    "border-burgundy-line bg-burgundy-soft text-burgundy",
  [ARTICLE_STATUS.REVISED]: "border-info-line bg-info-soft text-info",
  [ARTICLE_STATUS.ACCEPTED]: "border-success-line bg-success-soft text-success",
  [ARTICLE_STATUS.REJECTED]: "border-burgundy-line bg-burgundy-soft text-burgundy",
  [ARTICLE_STATUS.PUBLISHED]: "border-success-line bg-success-soft text-success",
});
