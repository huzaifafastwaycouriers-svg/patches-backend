import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Gallery } from "../models/gallery.model.js";
import { PatchType } from "../models/patchType.model.js";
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

const uploadGalleryImage = async (file) => {
  if (!file?.path) return null;

  try {
    const uploadedFile = await uploadOnCloudinary(file.path, "galleries");
    return uploadedFile?.secure_url || null;
  } finally {
    removeLocalFile(file.path);
  }
};

const getPatchTypeIdBySlug = async (slug) => {
  if (typeof slug !== "string" || !slug.trim()) {
    throw new ApiError(400, "Patch type slug cannot be empty");
  }

  const patchType = await PatchType.findOne({ slug: slug.trim() }).select(
    "_id",
  );
  if (!patchType) {
    throw new ApiError(404, "Patch type not found");
  }

  return patchType._id;
};

const createGallery = asyncHandler(async (req, res) => {
  const { title, shortDescription, patchTypeSlug } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (!shortDescription?.trim()) {
    throw new ApiError(400, "Short description is required");
  }

  const patchTypeId =
    patchTypeSlug === undefined
      ? undefined
      : await getPatchTypeIdBySlug(patchTypeSlug);

  const imageFile = req.files?.image?.[0];
  if (!imageFile) {
    throw new ApiError(400, "Image is required");
  }

  const imageUrl = await uploadGalleryImage(imageFile);
  if (!imageUrl) {
    throw new ApiError(500, "Gallery image upload failed");
  }

  const gallery = await Gallery.create({
    title: title.trim(),
    shortDescription: shortDescription.trim(),
    image: imageUrl,
    ...(patchTypeId && { patch_type: patchTypeId }),
  });

  return res
    .status(201)
    .json(new ApiResponse(201, gallery, "Gallery created successfully"));
});

const getGalleries = asyncHandler(async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const slug = typeof req.query.slug === "string" ? req.query.slug.trim() : "";

    const options = {
      page,
      limit,
      customLabels: {
        totalDocs: "totalRecords",
        docs: "data",
      },
    };

    const aggregatePipeline = Gallery.aggregate([
      // 1. Patch Type collection se lookup (populate) karein
      {
        $lookup: {
          from: "patchtypes", // Aapki MongoDB collection ka exact naam (usually lowercase & plural)
          localField: "patch_type", // Gallery schema me mojood reference field
          foreignField: "_id", // PatchType model ka _id
          pipeline: [
            {
              // Sirf slug aur title select karne ke liye
              $project: {
                slug: 1,
                title: 1,
              },
            },
          ],
          as: "patch_type",
        },
      },
      // 2. $lookup hamesha Array return karta hai, isse single Object me convert karne ke liye:
      {
        $unwind: {
          path: "$patch_type",
          preserveNullAndEmptyArrays: true, // Agar patch_type na ho to document fail na ho
        },
      },
      ...(slug ? [{ $match: { "patch_type.slug": slug } }] : []),
      // 3. Sorting
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);

    const paginatedResult = await Gallery.aggregatePaginate(
      aggregatePipeline,
      options,
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          paginatedResult,
          "Galleries list fetched successfully",
        ),
      );
  } catch (error) {
    return next(
      new ApiError(500, error?.message || "Failed to fetch galleries list"),
    );
  }
});

const updateGallery = asyncHandler(async (req, res) => {
  const { galleryId } = req.params;
  const { title, shortDescription, patchTypeSlug } = req.body;
  const imageFile = req.files?.image?.[0];

  if (
    title === undefined &&
    shortDescription === undefined &&
    patchTypeSlug === undefined &&
    !imageFile
  ) {
    throw new ApiError(400, "At least one gallery field is required");
  }

  const gallery = await Gallery.findById(galleryId);

  if (!gallery) {
    throw new ApiError(404, "Gallery not found");
  }

  if (title !== undefined) {
    if (!title?.trim()) {
      throw new ApiError(400, "Title cannot be empty");
    }
    gallery.title = title.trim();
  }

  if (shortDescription !== undefined) {
    if (!shortDescription?.trim()) {
      throw new ApiError(400, "Short description cannot be empty");
    }
    gallery.shortDescription = shortDescription.trim();
  }

  if (patchTypeSlug !== undefined) {
    gallery.patch_type = await getPatchTypeIdBySlug(patchTypeSlug);
  }

  if (imageFile) {
    const previousImageUrl = gallery.image;
    const imageUrl = await uploadGalleryImage(imageFile);

    if (!imageUrl) {
      throw new ApiError(500, "Gallery image upload failed");
    }

    gallery.image = imageUrl;
    await deleteFromCloudinary(previousImageUrl);
  }

  const updatedGallery = await gallery.save();

  return res
    .status(200)
    .json(new ApiResponse(200, updatedGallery, "Gallery updated successfully"));
});

const deleteGallery = asyncHandler(async (req, res) => {
  const { galleryId } = req.params;
  const gallery = await Gallery.findByIdAndDelete(galleryId);

  if (!gallery) {
    throw new ApiError(404, "Gallery not found");
  }

  await deleteFromCloudinary(gallery.image);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Gallery deleted successfully"));
});

export { createGallery, getGalleries, updateGallery, deleteGallery };
