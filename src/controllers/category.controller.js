// import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Category } from "../models/category.model.js";
// import {
//   deleteFromCloudinary,
//   uploadOnCloudinary,
// } from "../utils/cloudinary.js";

// const removeLocalFile = (filePath) => {
//   if (!filePath) return;

//   try {
//     fs.unlinkSync(filePath);
//   } catch (error) {
//     console.log("Failed to remove local file:", error.message);
//   }
// };

// const uploadCategoryFile = async (file) => {
//   if (!file?.path) return null;

//   const uploadedFile = await uploadOnCloudinary(file.path, "categories");
//   removeLocalFile(file.path);

//   return uploadedFile?.secure_url || null;
// };

const getCategoriesWithSubCat = asyncHandler(async (req, res) => {
  const categories = await Category.find()
    .sort({ createdAt: -1 })
    .select("title")
    .populate({ path: "subCategories", select: "title coverImage slug" });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: categories,
      },
      "Categories fetched successfully",
    ),
  );
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find()
    .sort({ createdAt: -1 })
    .select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: categories,
      },
      "Categories fetched successfully",
    ),
  );
});

const activeDeactiveCategory = asyncHandler(async (req, res) => {
  const { categorySlug } = req.params;
  const { isActive } = req.body;

  const category = await Category.findOneAndUpdate(
    { slug: categorySlug },
    {
      $set: {
        isActive: isActive,
      },
    },
    { returnDocument: "after" },
  );

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, category, "Category status updated successfully"),
    );
});

// const addCategory = asyncHandler(async (req, res) => {
//   const { title, price } = req.body;

//   if (!title?.trim()) {
//     throw new ApiError(400, "Title is required");
//   }
//   if (price === undefined) {
//     throw new ApiError(400, "Price is required");
//   }

//   const existingCategory = await Category.findOne({
//     title: { $regex: `^${title.trim()}$`, $options: "i" },
//   });

//   if (existingCategory) {
//     throw new ApiError(409, "Category already exists");
//   }

//   const imageFile = req.files?.image?.[0];
//   const imageUrl = await uploadCategoryFile(imageFile);

//   const category = await Category.create({
//     title: title.trim(),
//     price: price ? Number(price) : undefined,
//     image: imageUrl || undefined,
//   });

//   return res
//     .status(201)
//     .json(new ApiResponse(201, category, "Category created successfully"));
// });

// const updateCategory = asyncHandler(async (req, res) => {
//   const { categorySlug } = req.params;
//   const { title, price } = req.body;

//   const category = await Category.findOne({ slug: categorySlug });

//   if (!category) {
//     throw new ApiError(404, "Category not found");
//   }

//   let existingImageUrl = category.image;
//   if (!title?.trim() || price === undefined) {
//     throw new ApiError(400, "Title and price are required");
//   }
//   if (price !== undefined) {
//     category.price = Number(price);
//   }

//   const imageFile = req.files?.image?.[0];

//   if (imageFile) {
//     category.image = await uploadCategoryFile(imageFile);
//   }

//   await deleteFromCloudinary(existingImageUrl);

//   const updatedCategory = await category.save();

//   return res
//     .status(200)
//     .json(
//       new ApiResponse(200, updatedCategory, "Category updated successfully"),
//     );
// });

// const deleteCategory = asyncHandler(async (req, res) => {
//   const { categorySlug } = req.params;

//   const category = await Category.findOneAndDelete({ slug: categorySlug });
//   console.log("🚀 ~ category:", category);

//   let existingImageUrl = category.image;
//   await deleteFromCloudinary(existingImageUrl);

//   if (!category) {
//     throw new ApiError(404, "Category not found");
//   }

//   return res
//     .status(200)
//     .json(new ApiResponse(200, null, "Category deleted successfully"));
// });

export {
  // addCategory,
  getCategories,
  // updateCategory,
  // deleteCategory,
  activeDeactiveCategory,
  getCategoriesWithSubCat,
};
