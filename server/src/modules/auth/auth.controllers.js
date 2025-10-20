import { asyncHandler } from "../../utils/asyncHandler.js";
import { registerUserService } from "./auth.services.js";

export const registerUserController = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;

  const newUser = await registerUserService({
    name,
    username,
    password,
    email,
  });
  res.status(201).json(newUser);
});
