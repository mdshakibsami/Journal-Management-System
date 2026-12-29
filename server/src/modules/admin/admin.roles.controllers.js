import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ROLE_REQUEST_STATUS } from "../../constants/roles.js";

const getUsersWithPendingRoleRequestsController = asyncHandler(
  async (req, res) => {
    // Find users where roleRequest exists and status is "pending"
    const users = await User.find({
      "roleRequest.status": ROLE_REQUEST_STATUS.PENDING,
    })
      .select("name username email role profileImage roleRequest")
      .lean();

    const result = users.map((user) => ({
      userId: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
      requestedRole: user.roleRequest?.requestedRole,
      reason: user.roleRequest?.reason,
      createdAt: user.roleRequest?.createdAt,
    }));

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { requests: result, count: result.length },
          "Pending role requests fetched successfully",
        ),
      );
  },
);

const handleRoleRequestController = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { action, reason } = req.body;

  if (!["approve", "reject"].includes(action)) {
    throw new ApiError(400, "Action must be 'approve' or 'reject'");
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (!user.roleRequest) {
    throw new ApiError(404, "No role request found for this user");
  }

  if (user.roleRequest.status !== ROLE_REQUEST_STATUS.PENDING) {
    throw new ApiError(400, "This role request has already been processed");
  }

  // If approve, update user role
  if (action === "approve") {
    user.role = user.roleRequest.requestedRole;
    user.roleRequest.status = ROLE_REQUEST_STATUS.APPROVED;
  } else {
    user.roleRequest.status = ROLE_REQUEST_STATUS.REJECTED;
    user.roleRequest.rejectionReason = reason || "No reason provided";
  }

  // Update role request reviewed info
  user.roleRequest.reviewedAt = Date.now();
  user.roleRequest.reviewedBy = req.user._id;

  await user.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        `Role request ${action === "approve" ? "approved" : "rejected"} successfully`,
      ),
    );
});

export {
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
};
