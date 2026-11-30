import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Border } from "../models/border.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadBorderFile = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "borders");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const getBorders = asyncHandler(async (req, res) => {
  const borders = await Border.find().sort({ createdAt: -1 }).select("-__v");

  return res
    .status(200)
    .json(
      new ApiResponse(200, { data: borders }, "Borders fetched successfully"),
    );
});

const addBorder = asyncHandler(async (req, res) => {
  const { title, price } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (price === undefined) {
    throw new ApiError(400, "Price is required");
  }

  const existingBorder = await Border.findOne({
    title: { $regex: `^${title.trim()}$`, $options: "i" },
  });

  if (existingBorder) {
    throw new ApiError(409, "Border already exists");
  }

  const imageFile = req.files?.image?.[0];
  const imageUrl = await uploadBorderFile(imageFile);

  const border = await Border.create({
    title: title.trim(),
    price: Number(price),
    image: imageUrl || undefined,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, border, "Border created successfully"));
});

const updateBorder = asyncHandler(async (req, res) => {
  const { borderSlug } = req.params;
  const { title, price } = req.body;

  const border = await Border.findOne({ slug: borderSlug });

  if (!border) {
    throw new ApiError(404, "Border not found");
  }

  if (!title?.trim() || price === undefined) {
    throw new ApiError(400, "Title and price are required");
  }

  border.title = title.trim();
  border.price = Number(price);

  const existingImageUrl = border.image;
  const imageFile = req.files?.image?.[0];

  if (imageFile) {
    border.image = await uploadBorderFile(imageFile);
    await deleteFromCloudinary(existingImageUrl);
  }

  const updatedBorder = await border.save();

  return res
    .status(200)
    .json(new ApiResponse(200, updatedBorder, "Border updated successfully"));
});

const activeDeactiveBorder = asyncHandler(async (req, res) => {
  const { borderSlug } = req.params;
  const { isActive } = req.body;

  const border = await Border.findOneAndUpdate(
    { slug: borderSlug },
    { $set: { isActive } },
    { returnDocument: "after" },
  );

  if (!border) {
    throw new ApiError(404, "Border not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, border, "Border status updated successfully"));
});

const deleteBorder = asyncHandler(async (req, res) => {
  const { borderSlug } = req.params;

  const border = await Border.findOneAndDelete({
    slug: borderSlug,
  });

  if (!border) {
    throw new ApiError(404, "Border not found");
  }

  await deleteFromCloudinary(border.image);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Border deleted successfully"));
});

export {
  addBorder,
  getBorders,
  updateBorder,
  deleteBorder,
  activeDeactiveBorder,
};
