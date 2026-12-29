import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

const formatIssues = (issues) =>
  issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

export const validate = ({ body, params, query } = {}) => {
  return (req, _res, next) => {
    try {
      if (params) req.params = params.parse(req.params || {});
      if (query) req.query = query.parse(req.query || {});
      if (body) req.body = body.parse(req.body ?? {});
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(
          new ApiError(400, "Validation failed", formatIssues(error.issues)),
        );
      }
      return next(error);
    }
  };
};
