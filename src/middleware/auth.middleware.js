import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

const verifySuperAdminJWT = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    if (decodedToken.role !== "super_admin") {
      throw new ApiError(403, "Forbidden Only admin can perform this action");
    }

    const user = await User.findOne({ _id: decodedToken?._id });

    req.user = user;

    next();
  } catch (error) {
    throw new ApiError(401, error.message || "Unauthorized request");
  }
});

const verifyUserJWT = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, "Unauthorized request");
    }

    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, error.message || "Unauthorized request");
  }
});

const verifyOwnerJWT = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    if (decodedToken.role !== "owner") {
      throw new ApiError(403, "Forbidden Only owner can perform this action");
    }

    const user = await User.findOne({ _id: decodedToken?._id });

    req.user = user;

    next();
  } catch (error) {
    throw new ApiError(401, error.message || "Unauthorized request");
  }
});

export { verifySuperAdminJWT, verifyOwnerJWT, verifyUserJWT };
