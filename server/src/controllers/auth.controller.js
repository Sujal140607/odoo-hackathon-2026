import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { registerUser, loginUser, logoutUser, getCurrentUser } from "../services/auth.service.js";

const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);

  res
    .status(201)
    .cookie("token", token, logoutUser().cookieOptions)
    .json(new ApiResponse(201, { user, token }, "Registration successful"));
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);

  res
    .status(200)
    .cookie("token", token, logoutUser().cookieOptions)
    .json(new ApiResponse(200, { user, token }, "Login successful"));
});

const logout = asyncHandler(async (req, res) => {
  const { cookieOptions } = logoutUser();

  res
    .status(200)
    .clearCookie("token", cookieOptions)
    .json(new ApiResponse(200, null, "Logout successful"));
});

const getMe = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"));
});

export { register, login, logout, getMe };
