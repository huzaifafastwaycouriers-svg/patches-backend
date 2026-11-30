import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import OrderIssue from "../models/orderIssue.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadIssueImages = async (files = []) => {
  const imageUrls = [];

  for (const file of files) {
    const uploadedFile = await uploadOnCloudinary(file.path, "order-issues");
    removeLocalFile(file.path);

    if (uploadedFile?.secure_url) {
      imageUrls.push(uploadedFile.secure_url);
    }
  }

  return imageUrls;
};

const createOrderIssue = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, subject, problem, orderId } = req.body;

  if (!firstName?.trim()) {
    throw new ApiError(400, "First name is required");
  }

  if (firstName.trim().length < 2) {
    throw new ApiError(400, "First name must be at least 2 characters");
  }

  if (!lastName?.trim()) {
    throw new ApiError(400, "Last name is required");
  }

  if (lastName.trim().length < 2) {
    throw new ApiError(400, "Last name must be at least 2 characters");
  }

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new ApiError(400, "Invalid email address");
  }

  if (!subject?.trim()) {
    throw new ApiError(400, "Subject is required");
  }

  if (subject.trim().length < 3) {
    throw new ApiError(400, "Subject must be at least 3 characters");
  }

  if (!problem?.trim()) {
    throw new ApiError(400, "Problem details are required");
  }

  if (problem.trim().length < 10) {
    throw new ApiError(400, "Problem details must be at least 10 characters");
  }

  if (!orderId?.trim()) {
    throw new ApiError(400, "Order ID is required");
  }

  const imageFiles = req.files?.images || [];
  if (imageFiles.length > 6) {
    throw new ApiError(400, "You can upload up to 6 images");
  }

  const multipleImages = await uploadIssueImages(imageFiles);
  const orderIssue = await OrderIssue.create({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    subject: subject.trim(),
    problem: problem.trim(),
    orderId: orderId.trim(),
    multipleImages,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(201, orderIssue, "Order issue submitted successfully"),
    );
});

const getOrderIssues = asyncHandler(async (req, res) => {
  const orderIssues = await OrderIssue.find()
    .select("-__v")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, orderIssues, "Order issues fetched successfully"),
    );
});

const getOrderIssueById = asyncHandler(async (req, res) => {
  const { orderIssueId } = req.params;
  const orderIssue = await OrderIssue.findById(orderIssueId).select("-__v");

  if (!orderIssue) {
    throw new ApiError(404, "Order issue not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, orderIssue, "Order issue fetched successfully"));
});

const updateOrderIssueStatus = asyncHandler(async (req, res) => {
  const { orderIssueId } = req.params;
  const { status } = req.body;

  if (!["pending", "in-review", "resolved"].includes(status)) {
    throw new ApiError(400, "Status must be pending, in-review, or resolved");
  }

  const orderIssue = await OrderIssue.findByIdAndUpdate(
    orderIssueId,
    { $set: { status } },
    { new: true, runValidators: true },
  ).select("-__v");

  if (!orderIssue) {
    throw new ApiError(404, "Order issue not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        orderIssue,
        "Order issue status updated successfully",
      ),
    );
});

export {
  createOrderIssue,
  getOrderIssues,
  getOrderIssueById,
  updateOrderIssueStatus,
};
