import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { FreeQoute, PRICE_ORDER_STATUSES } from "../models/freeQoute.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadFreeQouteImage = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "freeQoutes");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const createFreeQoute = asyncHandler(async (req, res) => {
  const { name, email, phoneNumber, comment, budget, application } = req.body;

  if (!name?.trim()) {
    throw new ApiError(400, "Name is required");
  }

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  if (!phoneNumber?.trim()) {
    throw new ApiError(400, "Phone number is required");
  }

  if (!comment?.trim()) {
    throw new ApiError(400, "Comment is required");
  }

  if (budget === undefined || budget === null || budget === "") {
    throw new ApiError(400, "Budget is required");
  }

  if (!application?.trim()) {
    throw new ApiError(400, "Application is required");
  }

  const imageFile = req.files?.image?.[0];
  const image =
    (await uploadFreeQouteImage(imageFile)) ||
    (typeof req.body.image === "string" ? req.body.image.trim() : "");

  if (!image) {
    throw new ApiError(400, "Image is required");
  }

  const freeQoute = await FreeQoute.create({
    name: name.trim(),
    image,
    email: email.trim(),
    phoneNumber: phoneNumber.trim(),
    comment: comment.trim(),
    budget,
    application: application.trim(),
  });

  return res
    .status(201)
    .json(
      new ApiResponse(201, freeQoute, "Quote request submitted successfully"),
    );
});

const getFreeQoutes = asyncHandler(async (req, res) => {
  const freeQoutes = await FreeQoute.find()
    .sort({ createdAt: -1 })
    .select("-__v");

  return res
    .status(200)
    .json(
      new ApiResponse(200, freeQoutes, "Quote requests fetched successfully"),
    );
});

const updateFreeQouteStatus = asyncHandler(async (req, res) => {
  const { freeQouteId } = req.params;
  const { status } = req.body;

  if (!PRICE_ORDER_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Status must be one of: ${PRICE_ORDER_STATUSES.join(", ")}`,
    );
  }

  const freeQoute = await FreeQoute.findByIdAndUpdate(
    freeQouteId,
    { $set: { status } },
    { new: true, runValidators: true },
  ).select("-__v");

  if (!freeQoute) {
    throw new ApiError(404, "Quote request not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, freeQoute, "Quote status updated successfully"));
});

export { createFreeQoute, getFreeQoutes, updateFreeQouteStatus };
