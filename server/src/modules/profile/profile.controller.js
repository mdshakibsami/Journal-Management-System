import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  deleteUserProfileService,
  getUserProfileServices,
  updateUserProfileService,
  verifyAccountService,
  verifyEmailSendService,
  uploadAvatarService,
} from "./profile.service.js";

const getUserProfileController = asyncHandler(async (req, res) => {
  const id = req.user._id;
  if (!id) throw new ApiError(400, "User id is required");

  const user = await getUserProfileServices(id);

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Found the user information"));
});

const verifyEmailSendController = asyncHandler(async (req, res) => {
  const id = req.user._id;
  if (!id) throw new ApiError(400, "User id is required");

  await verifyEmailSendService(id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Verification token is send to your email"));
});

const verifyEmailController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const id = req.user._id;
  if (!id || !token) throw new ApiError(400, "Invalid request");

  await verifyAccountService(id, token);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Your account is verified"));
});

const updateUserProfileController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const updatedInfo = req.body;

  await updateUserProfileService(userId, updatedInfo);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Profile updated successfully"));
});

const uploadAvatarController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const file = req.file;
  const result = await uploadAvatarService(userId, file);

  return res
    .status(200)
    .json(new ApiResponse(200, result, "User avatar uploaded successfully"));
});

const deleteUserController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await deleteUserProfileService(userId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "User deleted successfully"));
});

export {
  getUserProfileController,
  verifyEmailSendController,
  verifyEmailController,
  updateUserProfileController,
  uploadAvatarController,
  deleteUserController,
};
