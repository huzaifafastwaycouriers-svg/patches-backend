import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Coverage } from "../models/coverage.model.js";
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

const uploadCoverageFile = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "coverages");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const getCoverages = asyncHandler(async (req, res) => {
  const coverages = await Coverage.find()
    .sort({ createdAt: -1 })
    .select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: coverages,
      },
      "Coverages fetched successfully",
    ),
  );
});

const addCoverage = asyncHandler(async (req, res) => {
  const { title, price } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (price === undefined) {
    throw new ApiError(400, "Price is required");
  }

  const existingCoverage = await Coverage.findOne({
    title: { $regex: `^${title.trim()}$`, $options: "i" },
  });

  if (existingCoverage) {
    throw new ApiError(409, "Coverage already exists");
  }

  const imageFile = req.files?.image?.[0];
  const imageUrl = await uploadCoverageFile(imageFile);

  const coverage = await Coverage.create({
    title: title.trim(),
    price: Number(price),
    image: imageUrl || undefined,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, coverage, "Coverage created successfully"));
});

const updateCoverage = asyncHandler(async (req, res) => {
  const { coverageSlug } = req.params;
  const { title, price } = req.body;

  const coverage = await Coverage.findOne({ slug: coverageSlug });

  if (!coverage) {
    throw new ApiError(404, "Coverage not found");
  }

  if (!title?.trim() || price === undefined) {
    throw new ApiError(400, "Title and price are required");
  }

  coverage.title = title.trim();
  coverage.price = Number(price);

  const existingImageUrl = coverage.image;
  const imageFile = req.files?.image?.[0];

  if (imageFile) {
    coverage.image = await uploadCoverageFile(imageFile);
    await deleteFromCloudinary(existingImageUrl);
  }

  const updatedCoverage = await coverage.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedCoverage, "Coverage updated successfully"),
    );
});

const activeDeactiveCoverage = asyncHandler(async (req, res) => {
  const { coverageSlug } = req.params;
  const { isActive } = req.body;

  const coverage = await Coverage.findOneAndUpdate(
    { slug: coverageSlug },
    {
      $set: {
        isActive,
      },
    },
    { returnDocument: "after" },
  );

  if (!coverage) {
    throw new ApiError(404, "Coverage not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, coverage, "Coverage status updated successfully"),
    );
});

const deleteCoverage = asyncHandler(async (req, res) => {
  const { coverageSlug } = req.params;

  const coverage = await Coverage.findOneAndDelete({
    slug: coverageSlug,
  });

  if (!coverage) {
    throw new ApiError(404, "Coverage not found");
  }

  await deleteFromCloudinary(coverage.image);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Coverage deleted successfully"));
});

export {
  addCoverage,
  getCoverages,
  updateCoverage,
  deleteCoverage,
  activeDeactiveCoverage,
};
