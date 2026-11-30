import fs from "fs";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import PriceOrder, {
  PRICE_ORDER_STATUSES,
} from "../models/priceOrder.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const requiredText = (value, fieldName) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  return value.trim();
};

const numericField = (value, fieldName, { min = 0, integer = false } = {}) => {
  const number = Number(value);

  if (
    value === undefined ||
    value === null ||
    value === "" ||
    !Number.isFinite(number) ||
    number < min ||
    (integer && !Number.isInteger(number))
  ) {
    throw new ApiError(400, `Valid ${fieldName} is required`);
  }

  return number;
};

const uploadPriceOrderImage = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "priceOrders");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const createPriceOrder = asyncHandler(async (req, res) => {
  const name = requiredText(req.body.name, "Name");
  const email = requiredText(req.body.email, "Email");
  const phoneNumber = requiredText(req.body.phoneNumber, "Phone number");
  const patchType = requiredText(req.body.patchType, "Patch type");
  const dimension = requiredText(req.body.dimension, "Dimension");
  const width = numericField(req.body.width, "width", { min: 0.01 });
  const height = numericField(req.body.height, "height", { min: 0.01 });
  const border = requiredText(req.body.border, "Border");
  const backing = requiredText(req.body.backing, "Backing");
  const coverage = requiredText(req.body.coverage, "Coverage");
  const quantity = numericField(req.body.quantity, "quantity", {
    min: 1,
    integer: true,
  });
  const basePrice = numericField(req.body.basePrice, "base price");
  const totalAmount = numericField(req.body.totalAmount, "total amount");
  const imageFile = req.files?.image?.[0];
  const imageUrl =
    (await uploadPriceOrderImage(imageFile)) ||
    (typeof req.body.image === "string" ? req.body.image.trim() : "");

  if (!imageUrl) throw new ApiError(400, "Image is required");

  const priceOrder = await PriceOrder.create({
    name,
    email,
    phoneNumber,
    image: imageUrl,
    patchType,
    dimension,
    width,
    height,
    border,
    backing,
    coverage,
    quantity,
    basePrice,
    totalAmount,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, priceOrder, "Price order created successfully"));
});

const getPriceOrders = asyncHandler(async (req, res) => {
  const priceOrders = await PriceOrder.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, priceOrders, "Price orders fetched successfully"),
    );
});

const getPriceOrderBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new ApiError(400, "Price order slug is required");

  const priceOrder = await PriceOrder.findOne({ slug });
  if (!priceOrder) throw new ApiError(404, "Price order not found");

  return res
    .status(200)
    .json(new ApiResponse(200, priceOrder, "Price order fetched successfully"));
});

const updatePriceOrderStatus = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const status =
    typeof req.body.status === "string" ? req.body.status.trim() : "";

  if (!slug) throw new ApiError(400, "Price order slug is required");
  if (!PRICE_ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, "Valid price order status is required");
  }

  const priceOrder = await PriceOrder.findOneAndUpdate(
    { slug },
    { status },
    { new: true, runValidators: true },
  );

  if (!priceOrder) throw new ApiError(404, "Price order not found");

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        priceOrder,
        "Price order status updated successfully",
      ),
    );
});

export {
  createPriceOrder,
  getPriceOrders,
  getPriceOrderBySlug,
  updatePriceOrderStatus,
};
