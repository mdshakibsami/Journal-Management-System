import { PAGINATION } from "../constants/limits.js";

/**
 * Normalize page/limit query values and compute the Mongo skip offset.
 * @param {{page?: string|number, limit?: string|number}} query
 * @param {{maxLimit?: number}} [options]
 * @returns {{pageNum: number, limitNum: number, skip: number}}
 */
export const parsePagination = (
  query = {},
  { maxLimit = PAGINATION.MAX_LIMIT } = {},
) => {
  const pageNum = Math.max(
    parseInt(query.page, 10) || PAGINATION.DEFAULT_PAGE,
    1,
  );
  const limitNum = Math.min(
    Math.max(parseInt(query.limit, 10) || PAGINATION.DEFAULT_LIMIT, 1),
    maxLimit,
  );
  return { pageNum, limitNum, skip: (pageNum - 1) * limitNum };
};
