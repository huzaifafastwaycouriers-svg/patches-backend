import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";

const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating referesh and access token",
    );
  }
};

const createUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, phoneNumber } = req.body;

  if (
    !firstName?.trim() ||
    !lastName?.trim() ||
    !email?.trim() ||
    !password?.trim() ||
    !phoneNumber?.trim()
  ) {
    throw new ApiError(400, "All fields are required");
  }

  const existedUser = await User.findOne({
    $or: [{ email }, { phoneNumber }],
  });

  if (existedUser) {
    throw new ApiError(
      409,
      "User with this email or phone number already exists",
    );
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phoneNumber,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiResponse(200, createdUser, "User registered Successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, "email is required");
  }
  if (!password) {
    throw new ApiError(400, "Password is required");
  }

  const user = await User.findOne({
    $or: [{ email }],
  });
  if (!user) {
    throw new ApiError(
      404,
      "User with this email not exists, please sign up first",
    );
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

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
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged In Successfully",
      ),
    );
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword?.trim() || !newPassword?.trim()) {
    throw new ApiError(400, "Current password and new password are required");
  }

  const isPasswordValid = await req.user.isPasswordCorrect(currentPassword);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid current password");
  }

  req.user.password = newPassword;
  req.user.refreshToken = undefined;
  await req.user.save({ validateBeforeSave: false });

  const cookieOptions = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});

const getUsers = asyncHandler(async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const myPipeline = User.aggregate([
      {
        $match: {
          role: { $ne: "super_admin" },
        },
      },
      {
        $project: {
          password: 0,
          refreshToken: 0,
        },
      },
    ]);

    const options = {
      page,
      limit,
      customLabels: {
        totalDocs: "totalRecords",
        docs: "data",
      },
    };

    const paginatedResult = await User.aggregatePaginate(myPipeline, options);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          paginatedResult,
          "Users list fetched successfully",
        ),
      );
  } catch (error) {
    return next(
      new ApiError(500, error?.message || "Failed to fetch users list"),
    );
  }
});

// const logoutUser = asyncHandler(async (req, res) => {
//   const updatedUser = await User.findByIdAndUpdate(
//     req.user._id,
//     {
//       $unset: {
//         refreshToken: 1,
//       },
//     },
//     {
//       returnDocument: "after",
//     },
//   );

//   const options = {
//     httpOnly: true,
//     secure: true,
//   };

//   return res
//     .status(200)
//     .clearCookie("accessToken", options)
//     .clearCookie("refreshToken", options)
//     .json(new ApiResponse(200, {}, "User logged Out"));
// });

// const refreshAccessToken = asyncHandler(async (req, res) => {
//   // as humne cookies me token save kia tha or body eslye dali k agar mobile app use kar raha ho to usme cookies nahi hoti islye body me bhi dal di
//   const incomingRefreshToken =
//     req.cookies.refreshToken || req.body.refreshToken;
//   if (!incomingRefreshToken) {
//     throw new ApiError(401, "unauthorized request");
//   }

//   try {
//     const decodedToken = jwt.verify(
//       incomingRefreshToken,
//       process.env.REFRESH_TOKEN_SECRET,
//     );

//     const user = await User.findById(decodedToken?._id);

//     if (!user) {
//       throw new ApiError(401, "Invalid refresh token");
//     }

//     if (incomingRefreshToken !== user?.refreshToken) {
//       throw new ApiError(401, "Refresh token is expired or used");
//     }

//     const options = {
//       httpOnly: true,
//       secure: true,
//     };

//     const { accessToken, newRefreshToken } =
//       await generateAccessAndRefereshTokens(user._id);

//     return res
//       .status(200)
//       .cookie("accessToken", accessToken, options)
//       .cookie("refreshToken", newRefreshToken, options)
//       .json(
//         new ApiResponse(
//           200,
//           { accessToken, refreshToken: newRefreshToken },
//           "Access token refreshed",
//         ),
//       );
//   } catch (error) {
//     throw new ApiError(401, error?.message || "Invalid refresh token");
//   }
// });

// const updateUser = asyncHandler(async (req, res) => {
//   try {
//     const { slugId } = req.params;
//     const { name, email, password, phoneNumber } = req.body;
//     const user = await User.findOne({ slug: slugId });
//     if (!user) {
//       throw new ApiError(404, "User not found");
//     }

//     if (name !== undefined) user.name = name;
//     if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
//     if (email !== undefined) user.email = email;
//     if (password !== undefined) user.password = password;

//     const updatedUser = await user.save();
//     const sanitizedUser = await User.findById(updatedUser._id).select(
//       "-password -refreshToken",
//     );

//     return res
//       .status(200)
//       .json(new ApiResponse(200, sanitizedUser, "User updated Successfully"));
//   } catch (error) {
//     throw new ApiError(400, error);
//   }
// });

// const activeDeactiveUser = asyncHandler(async (req, res) => {
//   try {
//     const { slugId } = req.params;
//     const { isActive } = req.body;
//     const userExist = await User.findOne({ slug: slugId });
//     if (!userExist) {
//       throw new ApiError(404, "User not found");
//     }

//     const updatedUser = await User.findByIdAndUpdate(
//       userExist?._id,
//       {
//         $set: {
//           isActive: isActive,
//         },
//       },
//       { returnDocument: "after" },
//     );

//     return res
//       .status(200)
//       .json(new ApiResponse(200, updatedUser, "User active status is updated"));
//   } catch (error) {
//     throw new ApiError(400, error);
//   }
// });

// const getUserDetails = asyncHandler(async (req, res, next) => {
//   try {
//     const { slugId } = req.params;

//     // Single user find karein aur uski website array ko fully populate karlein
//     const userDetails = await User.findOne({ slug: slugId })
//       .select("-password -refreshToken")
//       .populate("website"); // Yahan website model ka saara data (title, domain, description) load ho jayega

//     if (!userDetails) {
//       throw new ApiError(404, "User not found");
//     }

//     return res
//       .status(200)
//       .json(
//         new ApiResponse(
//           200,
//           userDetails,
//           "User details with websites fetched successfully",
//         ),
//       );
//   } catch (error) {
//     return next(
//       new ApiError(
//         error.statusCode || 500,
//         error?.message || "Failed to fetch user details",
//       ),
//     );
//   }
// });

// const changeOwnerPassword = asyncHandler(async (req, res, next) => {
//   const { password, newPassword } = req.body;
//   const user = req.user;

//   if ([password, newPassword].some((field) => field?.trim() === "")) {
//     throw new ApiError(400, "All fields are required");
//   }

//   const isPasswordValid = await user.isPasswordCorrect(password);
//   if (!isPasswordValid) {
//     throw new ApiError(401, "Invalid current password");
//   }

//   user.password = newPassword;
//   user.refreshToken = undefined;

//   await user.save({ validateBeforeSave: false });

//   const options = {
//     httpOnly: true,
//     secure: true,
//   };

//   return res
//     .status(200)
//     .clearCookie("accessToken", options)
//     .clearCookie("refreshToken", options)
//     .json(new ApiResponse(200, { loggedOut: true }));
// });

export {
  createUser,
  loginUser,
  changePassword,
  getUsers,
  // logoutUser,
  // refreshAccessToken,
  // updateUser,
  // activeDeactiveUser,
  // getUserDetails,
  // changeOwnerPassword,
};
