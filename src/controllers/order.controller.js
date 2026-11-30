import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Order from "../models/order.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadOrderFile = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "orders");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const createOrder = asyncHandler(async (req, res) => {
  const {
    name,
    phoneNumber,
    email,
    affordability,
    image,
    productTitle,
    productSlug,
    backing,
    coverage,
    borderType,
    width,
    height,
    quantity,
    pricing,
  } = req.body;

  if (!name?.trim()) {
    throw new ApiError(400, "Name is required");
  }

  if (!phoneNumber?.trim()) {
    throw new ApiError(400, "Phone number is required");
  }

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  if (!affordability?.trim()) {
    throw new ApiError(400, "Affordability is required");
  }

  if (!productTitle?.trim()) {
    throw new ApiError(400, "Product title is required");
  }

  if (!productSlug?.trim()) {
    throw new ApiError(400, "Product slug is required");
  }

  if (!backing) {
    throw new ApiError(400, "Backing is required");
  }

  if (!coverage) {
    throw new ApiError(400, "Coverage is required");
  }

  if (!borderType) {
    throw new ApiError(400, "Border type is required");
  }

  if (width === undefined || width === "" || !Number.isFinite(Number(width))) {
    throw new ApiError(400, "Valid width is required");
  }

  if (
    height === undefined ||
    height === "" ||
    !Number.isFinite(Number(height))
  ) {
    throw new ApiError(400, "Valid height is required");
  }

  if (
    quantity === undefined ||
    quantity === "" ||
    !Number.isInteger(Number(quantity)) ||
    Number(quantity) <= 0
  ) {
    throw new ApiError(400, "Valid quantity is required");
  }

  if (pricing === undefined || pricing === null || pricing === "") {
    throw new ApiError(400, "Pricing is required");
  }

  const imageFile = req.files?.image?.[0] || req.files?.coverImage?.[0];
  const imageUrl = imageFile ? await uploadOrderFile(imageFile) : image;

  const order = await Order.create({
    name: name.trim(),
    phoneNumber: phoneNumber.trim(),
    email: email.trim(),
    affordability: affordability.trim(),
    image: imageUrl || undefined,
    productTitle: productTitle.trim(),
    productSlug: productSlug.trim(),
    backing: JSON.parse(backing),
    coverage: JSON.parse(coverage),
    borderType: JSON.parse(borderType),
    width: Number(width),
    height: Number(height),
    quantity: Number(quantity),
    pricing: JSON.parse(pricing),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, order, "Order created successfully"));
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .select("name phoneNumber email createdAt quantity status")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, orders, "Orders fetched successfully"));
});

const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, order, "Order fetched successfully"));
});

export { createOrder, getOrders, getOrderById };
