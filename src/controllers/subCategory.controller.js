import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { SubCategory } from "../models/subCategory.model.js";
import { Coverage } from "../models/coverage.model.js";
import { Border } from "../models/border.model.js";
import { Backing } from "../models/backing.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { Category } from "../models/category.model.js";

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
    return typeof parsed === "string" ? JSON.parse(parsed) : parsed;
  } catch (err) {
    return [];
  }
};

const uploadSubCategoryFile = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "subCategories");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const normalizeFaqs = (faqs) => {
  let parsedFaqs = faqs;

  if (typeof parsedFaqs === "string") {
    try {
      parsedFaqs = JSON.parse(parsedFaqs);
    } catch (error) {
      parsedFaqs = [];
    }
  }

  if (!Array.isArray(parsedFaqs)) {
    return [{ q: "", a: "" }];
  }

  const normalized = parsedFaqs
    .map((faq) => {
      const q = typeof faq?.q === "string" ? faq.q.trim() : (faq?.q ?? "");
      const a = typeof faq?.a === "string" ? faq.a.trim() : (faq?.a ?? "");

      return {
        q: String(q).trim(),
        a: String(a).trim(),
      };
    })
    .filter((faq) => faq.q || faq.a);

  return normalized.length > 0 ? normalized : [{ q: "", a: "" }];
};

const createSubCategory = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    price,
    productDetail,
    faqs,
    coverages,
    backings,
    borderTypes,
  } = req.body;
  const { categoryId } = req.params;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (!description?.trim()) {
    throw new ApiError(400, "Description is required");
  }
  if (!productDetail?.trim()) {
    throw new ApiError(400, "Product detail is required");
  }

  const normalizedFaqs = normalizeFaqs(faqs);

  const existingSubCategory = await SubCategory.findOne({
    title: { $regex: `^${title.trim()}$`, $options: "i" },
  });

  if (existingSubCategory) {
    throw new ApiError(409, "SubCategory with this title already exists");
  }

  // 1. Cover Image Upload (Single)
  const coverImageFile = req.files?.coverImage?.[0];
  let coverImageUrl;
  if (coverImageFile) {
    coverImageUrl = await uploadSubCategoryFile(coverImageFile);
  }

  // 2. Multiple Images Upload (Array)
  const imageFiles = req.files?.images || [];
  let imageUrls = [];

  if (imageFiles.length > 0) {
    const uploadPromises = imageFiles.map((file) =>
      uploadSubCategoryFile(file),
    );
    imageUrls = await Promise.all(uploadPromises);
  }

  const subCategory = await SubCategory.create({
    title: title.trim(),
    description: description.trim(),
    price: price !== undefined && price !== "" ? Number(price) : undefined,
    coverImage: coverImageUrl || undefined,
    images: imageUrls.length > 0 ? imageUrls : [],
    parentCategory: categoryId,
    productDetail: productDetail.trim(),
    faqs: normalizedFaqs.length > 0 ? normalizedFaqs : [{ q: "", a: "" }],
    coverages: coverages?.length > 0 ? coverages : [],
    backings: backings?.length > 0 ? backings : [],
    borderTypes: borderTypes?.length > 0 ? borderTypes : [],
  });

  await Category.updateOne(
    { _id: categoryId },
    {
      $push: {
        subCategories: subCategory._id,
      },
    },
  );

  return res
    .status(201)
    .json(
      new ApiResponse(201, subCategory, "SubCategory created successfully"),
    );
});

const updateSubCategory = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    productDetail,
    faqs,
    coverages,
    backings,
    borderTypes,
    existingImages, // 1. Frontend se purane URLs (string ya string array) ayenge
  } = req.body;
  const { subcategoryId } = req.params;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (!description?.trim()) {
    throw new ApiError(400, "Description is required");
  }

  if (!productDetail?.trim()) {
    throw new ApiError(400, "Product detail is required");
  }

  // Safe parsing
  const backingsData = parseArrayField(backings);
  const coveragesData = parseArrayField(coverages);
  const borderTypesData = parseArrayField(borderTypes);
  const normalizedFaqs = normalizeFaqs(faqs);

  // 2. Existing images ko safe parse karein
  // Agar formData mein array single string ya JSON ban kar aya ho to normalize karein
  let parsedExistingImages = [];
  if (existingImages) {
    parsedExistingImages = parseArrayField(existingImages);
  }

  // Cover Image handling
  const coverImageFile = req.files?.coverImage?.[0];
  let coverImageUrl;
  if (coverImageFile) {
    coverImageUrl = await uploadSubCategoryFile(coverImageFile);
  }

  // 3. New Multiple Images Upload (Cloudinary)
  const imageFiles = req.files?.images || [];
  let newUploadedUrls = [];

  if (imageFiles.length > 0) {
    const uploadPromises = imageFiles.map((file) =>
      uploadSubCategoryFile(file),
    );
    newUploadedUrls = await Promise.all(uploadPromises);
    // null values filter kar dein agar koi upload fail ho
    newUploadedUrls = newUploadedUrls.filter(Boolean);
  }

  // 4. Purane URLs aur Naye uploaded URLs ko merge karein
  const finalImages = [...parsedExistingImages, ...newUploadedUrls];

  const subCategory = await SubCategory.updateOne(
    { _id: subcategoryId },
    {
      title: title.trim(),
      description: description.trim(),
      // Agar naya coverImage aya to update karein, warna field ko touch na karein
      ...(coverImageUrl && { coverImage: coverImageUrl }),
      images: finalImages, // Final merged array yahan jayega
      productDetail: productDetail.trim(),
      faqs: normalizedFaqs.length > 0 ? normalizedFaqs : [{ q: "", a: "" }],
      coverages: coveragesData,
      backings: backingsData,
      borderTypes: borderTypesData,
    },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, subCategory, "SubCategory updated successfully"),
    );
});
const getEachSubCategoryData = asyncHandler(async (req, res) => {
  const { subcategorySlug } = req.params;

  if (!subcategorySlug) {
    throw new ApiError(400, "SubCategory slug is required");
  }

  const subCategory = await SubCategory.findOne({
    slug: subcategorySlug,
    isActive: true,
  }).lean();

  // Slugs se matched complete documents parallel fetch karein
  const [backingsData, bordersData, coveragesData] = await Promise.all([
    Backing.find({
      slug: { $in: subCategory.backings || [] },
      isActive: true,
    }).lean(),
    Border.find({
      slug: { $in: subCategory.borderTypes || [] },
      isActive: true,
    }).lean(),
    Coverage.find({
      slug: { $in: subCategory.coverages || [] },
      isActive: true,
    }).lean(),
  ]);

  // Slugs arrays ko actual data objects se replace kar dein
  subCategory.backings = backingsData;
  subCategory.borderTypes = bordersData;
  subCategory.coverages = coveragesData;

  if (!subCategory) {
    throw new ApiError(404, "SubCategory not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, subCategory, "SubCategory fetched successfully"),
    );
});

const getSubCategories = asyncHandler(async (req, res) => {
  const { categoryId } = req.params;

  if (!categoryId) {
    throw new ApiError(400, "Category ID is required");
  }

  const subCategories = await SubCategory.find({
    parentCategory: categoryId,
    isActive: true,
  }).sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, subCategories, "SubCategories fetched successfully"),
    );
});

const getSubCategoryById = asyncHandler(async (req, res) => {
  const { subcategoryId } = req.params;

  if (!subcategoryId) {
    throw new ApiError(400, "SubCategory ID is required");
  }

  const subCategory = await SubCategory.findById(subcategoryId).lean();

  if (!subCategory) {
    throw new ApiError(404, "SubCategory not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, subCategory, "SubCategory fetched successfully"),
    );
});

export {
  createSubCategory,
  getSubCategories,
  updateSubCategory,
  getSubCategoryById,
  getEachSubCategoryData,
};
