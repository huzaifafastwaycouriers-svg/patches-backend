import fs from "fs";
import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { PatchType } from "../models/patchType.model.js";
import { Coverage } from "../models/coverage.model.js";
import { Backing } from "../models/backing.model.js";
import { Border } from "../models/border.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const parseArrayField = (field) => {
  if (!field) return [];
  if (Array.isArray(field)) return field;

  try {
    const parsed = typeof field === "string" ? JSON.parse(field) : field;
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const uploadPatchTypeCover = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "patchTypes");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const normalizeSlugs = (field) =>
  parseArrayField(field)
    .filter((slug) => typeof slug === "string")
    .map((slug) => slug.trim())
    .filter(Boolean);

const populatePatchTypeOptions = async (patchTypes, activeOnly = false) => {
  const backings = [
    ...new Set(patchTypes.flatMap(({ backings }) => backings || [])),
  ];
  const borderTypes = [
    ...new Set(patchTypes.flatMap(({ borderTypes }) => borderTypes || [])),
  ];
  const coverages = [
    ...new Set(patchTypes.flatMap(({ coverages }) => coverages || [])),
  ];
  const activeFilter = activeOnly ? { isActive: true } : {};

  const [backingsData, bordersData, coveragesData] = await Promise.all([
    Backing.find({ ...activeFilter, slug: { $in: backings } }).lean(),
    Border.find({ ...activeFilter, slug: { $in: borderTypes } }).lean(),
    Coverage.find({ ...activeFilter, slug: { $in: coverages } }).lean(),
  ]);

  const backingsBySlug = new Map(
    backingsData.map((backing) => [backing.slug, backing]),
  );
  const bordersBySlug = new Map(
    bordersData.map((border) => [border.slug, border]),
  );
  const coveragesBySlug = new Map(
    coveragesData.map((coverage) => [coverage.slug, coverage]),
  );

  return patchTypes.map((patchType) => ({
    ...patchType,
    backings: (patchType.backings || [])
      .map((slug) => backingsBySlug.get(slug))
      .filter(Boolean),
    borderTypes: (patchType.borderTypes || [])
      .map((slug) => bordersBySlug.get(slug))
      .filter(Boolean),
    coverages: (patchType.coverages || [])
      .map((slug) => coveragesBySlug.get(slug))
      .filter(Boolean),
  }));
};

const getPatchTypes = asyncHandler(async (req, res) => {
  const patchTypes = await PatchType.find()
    .sort({ createdAt: -1 })
    .select("-__v")
    .lean();
  const populatedPatchTypes = await populatePatchTypeOptions(patchTypes);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: populatedPatchTypes,
      },
      "Patch Type fetched successfully",
    ),
  );
});

const updatePatchType = asyncHandler(async (req, res) => {
  const { patchTypeId } = req.params;
  const { title, description, coverages, backings, borderTypes } = req.body;

  if (!patchTypeId) throw new ApiError(400, "Patch type ID is required");
  if (!title?.trim()) throw new ApiError(400, "Title is required");
  if (!description?.trim()) throw new ApiError(400, "Description is required");

  const patchType = await PatchType.findById(patchTypeId);
  if (!patchType) throw new ApiError(404, "Patch type not found");

  const existingPatchType = await PatchType.findOne({
    _id: { $ne: patchTypeId },
    title: { $regex: `^${title.trim()}$`, $options: "i" },
  });

  if (existingPatchType) {
    throw new ApiError(409, "Patch type with this title already exists");
  }

  patchType.title = title.trim();
  patchType.description = description.trim();
  patchType.coverages = normalizeSlugs(coverages);
  patchType.backings = normalizeSlugs(backings);
  patchType.borderTypes = normalizeSlugs(borderTypes);

  const coverImageUrl = await uploadPatchTypeCover(req.files?.coverImage?.[0]);
  if (coverImageUrl) patchType.coverImage = coverImageUrl;

  await patchType.save();

  return res
    .status(200)
    .json(new ApiResponse(200, patchType, "Patch type updated successfully"));
});

const updatePatchTypePricingChart = asyncHandler(async (req, res) => {
  const { _id, pricingChart } = req.body;

  if (typeof _id !== "string" || !mongoose.isValidObjectId(_id)) {
    throw new ApiError(400, "A valid patch type _id is required");
  }

  if (
    pricingChart === null ||
    typeof pricingChart !== "object" ||
    Array.isArray(pricingChart)
  ) {
    throw new ApiError(400, "pricingChart must be an object");
  }

  const patchType = await PatchType.findByIdAndUpdate(
    _id,
    { $set: { pricingChart } },
    { returnDocument: "after", runValidators: false },
  );

  if (!patchType) throw new ApiError(404, "Patch type not found");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        patchType,
        "Patch type pricing chart updated successfully",
      ),
    );
});

const getPatchTypeById = asyncHandler(async (req, res) => {
  const { patchTypeId } = req.params;
  if (!patchTypeId) throw new ApiError(400, "Patch type ID is required");

  const patchType = await PatchType.findById(patchTypeId).select("-__v");
  if (!patchType) throw new ApiError(404, "Patch type not found");

  return res
    .status(200)
    .json(new ApiResponse(200, patchType, "Patch type fetched successfully"));
});

const getEachPatchTypeData = asyncHandler(async (req, res) => {
  const { patchTypeSlug } = req.params;
  if (!patchTypeSlug) throw new ApiError(400, "Patch type slug is required");

  const patchType = await PatchType.findOne({
    slug: patchTypeSlug,
    isActive: true,
  }).lean();

  if (!patchType) throw new ApiError(404, "Patch type not found");

  const [populatedPatchType] = await populatePatchTypeOptions(
    [patchType],
    true,
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        populatedPatchType,
        "Patch type fetched successfully",
      ),
    );
});

export {
  getPatchTypes,
  updatePatchType,
  updatePatchTypePricingChart,
  getPatchTypeById,
  getEachPatchTypeData,
};
