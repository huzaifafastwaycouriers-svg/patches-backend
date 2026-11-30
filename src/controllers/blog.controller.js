import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Blog } from "../models/blog.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadBlogImage = async (file) => {
  if (!file?.path) return null;

  try {
    const uploadedFile = await uploadOnCloudinary(file.path, "blogs");
    return uploadedFile?.secure_url || null;
  } finally {
    removeLocalFile(file.path);
  }
};

const createBlogs = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, "Title is required");
  }

  if (!description?.trim()) {
    throw new ApiError(400, "Description is required");
  }

  const imageFile = req.files?.image?.[0];
  if (!imageFile) {
    throw new ApiError(400, "Image is required");
  }

  const imageUrl = await uploadBlogImage(imageFile);
  if (!imageUrl) {
    throw new ApiError(500, "Blog image upload failed");
  }

  const blog = await Blog.create({
    title: title.trim(),
    description: description.trim(),
    image: imageUrl,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, blog, "Blog created successfully"));
});

const getBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 }).select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: blogs,
      },
      "Blogs fetched successfully",
    ),
  );
});

const getEachBlog = asyncHandler(async (req, res) => {
  const { blogId } = req.params;
  const blog = await Blog.findById(blogId).select("-__v");

  if (!blog) {
    throw new ApiError(404, "Blog not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, blog, "Blog fetched successfully"));
});

const updateBlogById = asyncHandler(async (req, res) => {
  const { blogId } = req.params;
  const { title, description } = req.body;
  const imageFile = req.files?.image?.[0];

  if (title === undefined && description === undefined && !imageFile) {
    throw new ApiError(400, "At least one blog field is required");
  }

  const blog = await Blog.findById(blogId);

  if (!blog) {
    throw new ApiError(404, "Blog not found");
  }

  if (title !== undefined) {
    if (!title?.trim()) {
      throw new ApiError(400, "Title cannot be empty");
    }
    blog.title = title.trim();
  }

  if (description !== undefined) {
    if (!description?.trim()) {
      throw new ApiError(400, "Description cannot be empty");
    }
    blog.description = description.trim();
  }

  if (imageFile) {
    const imageUrl = await uploadBlogImage(imageFile);
    if (!imageUrl) {
      throw new ApiError(500, "Blog image upload failed");
    }
    blog.image = imageUrl;
  }

  await blog.save();

  return res
    .status(200)
    .json(new ApiResponse(200, blog, "Blog updated successfully"));
});

export { createBlogs, getBlogs, getEachBlog, updateBlogById };
