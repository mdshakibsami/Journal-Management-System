import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { runInTransaction } from "../../utils/transaction.js";
import { ROLES } from "../../constants/roles.js";
import { parsePagination } from "../../utils/pagination.js";
import {
  deleteArticlesOwnedByUserInSession,
  deleteFilesBestEffort,
} from "../article/article.services.js";

const getAllUsersController = asyncHandler(async (req, res) => {
  const { search = "" } = req.query;
  const { pageNum, limitNum, skip } = parsePagination(req.query);

  const query = {};
  if (search) {
    const regex = new RegExp(search, "i");
    query.$or = [
      { name: regex },
      { username: regex },
      { email: regex },
      { role: regex },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select("name username role email profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
      "All users fetched successfully",
    ),
  );
});

const deleteUserController = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  try {
    let fileUrls = [];
    await runInTransaction(async (session) => {
      const user = await User.findById(userId)
        .select("role profileImage")
        .session(session);
      if (!user) {
        throw new ApiError(404, "User not found");
      }
      if (user.role === ROLES.ADMIN) {
        throw new ApiError(403, "Admin users cannot be deleted");
      }

      fileUrls = await deleteArticlesOwnedByUserInSession(userId, session);
      if (user.profileImage) fileUrls.push(user.profileImage);
      await Review.deleteMany({ reviewerId: userId }).session(session);
      await Article.updateMany(
        {},
        { $pull: { assignedReviewers: { userId } } },
      ).session(session);
      await User.deleteOne({ _id: userId }).session(session);
    });

    await deleteFilesBestEffort(fileUrls);
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "User deleted successfully"));
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(500, "Server error while deleting account!");
  }
});

export { getAllUsersController, deleteUserController };
