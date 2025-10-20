import { User } from "../../models/user.model.js";

export const registerUserService = async (userInfo) => {
  // have to implement validation check
  const newUser = await User.create(userInfo);
  return newUser;
};
