import { User } from "../../models/user.model.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { loginUserService, registerUserService } from "./auth.services.js";

export const registerUserController = asyncHandler(async (req, res) => {
  const newUser = await registerUserService(req.body);
  res
    .status(201)
    .json(new ApiResponse(200, newUser, "User registered Successfully"));
});

export const loginUserController = asyncHandler(async (req, res) => {
  const loggedInUserData = await loginUserService(req.body);
  const { user, tokens } = loggedInUserData;
  const { accessToken, refreshToken } = tokens;

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user, accessToken, refreshToken },
        "User logged In Successfully"
      )
    );
});

export const logoutController = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { refreshToken: 1 } },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out Successfully"));
});



