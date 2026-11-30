import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Backing } from "../models/backing.model.js";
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

const uploadBackingFile = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "backings");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const getBackings = asyncHandler(async (req, res) => {
  const backings = await Backing.find().sort({ createdAt: -1 }).select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: backings,
      },
      "Backings fetched successfully",
    ),
  );
});

const addBacking = asyncHandler(async (req, res) => {
  const { title, price } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (price === undefined) {
    throw new ApiError(400, "Price is required");
  }

  const existingBacking = await Backing.findOne({
    title: { $regex: `^${title.trim()}$`, $options: "i" },
  });

  if (existingBacking) {
    throw new ApiError(409, "Backing already exists");
  }

  const imageFile = req.files?.image?.[0];
  const imageUrl = await uploadBackingFile(imageFile);

  const backing = await Backing.create({
    title: title.trim(),
    price: Number(price),
    image: imageUrl || undefined,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, backing, "Backing created successfully"));
});

const updateBacking = asyncHandler(async (req, res) => {
  const { backingSlug } = req.params;
  const { title, price } = req.body;

  const backing = await Backing.findOne({ slug: backingSlug });

  if (!backing) {
    throw new ApiError(404, "Backing not found");
  }

  if (!title?.trim() || price === undefined) {
    throw new ApiError(400, "Title and price are required");
  }

  backing.title = title.trim();
  backing.price = Number(price);

  const existingImageUrl = backing.image;
  const imageFile = req.files?.image?.[0];

  if (imageFile) {
    backing.image = await uploadBackingFile(imageFile);
    await deleteFromCloudinary(existingImageUrl);
  }

  const updatedBacking = await backing.save();

  return res
    .status(200)
    .json(new ApiResponse(200, updatedBacking, "Backing updated successfully"));
});

const activeDeactiveBacking = asyncHandler(async (req, res) => {
  const { backingSlug } = req.params;
  const { isActive } = req.body;

  const backing = await Backing.findOneAndUpdate(
    { slug: backingSlug },
    {
      $set: {
        isActive,
      },
    },
    { returnDocument: "after" },
  );

  if (!backing) {
    throw new ApiError(404, "Backing not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, backing, "Backing status updated successfully"));
});

const deleteBacking = asyncHandler(async (req, res) => {
  const { backingSlug } = req.params;

  const backing = await Backing.findOneAndDelete({
    slug: backingSlug,
  });

  if (!backing) {
    throw new ApiError(404, "Backing not found");
  }

  await deleteFromCloudinary(backing.image);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Backing deleted successfully"));
});

export {
  addBacking,
  getBackings,
  updateBacking,
  deleteBacking,
  activeDeactiveBacking,
};
