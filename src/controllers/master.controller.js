import { Category } from "../models/category.model.js";
import { Coverage } from "../models/coverage.model.js";
import { Border } from "../models/border.model.js";
import { Backing } from "../models/backing.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
const customOrderOptions = asyncHandler(async (req, res) => {
  const [categories, coverages, borders, backings] = await Promise.all([
    Category.find({ isActive: true }).sort({ title: 1 }).select("-__v"),
    Coverage.find({ isActive: true }).sort({ title: 1 }).select("-__v"),
    Border.find({ isActive: true }).sort({ title: 1 }).select("-__v"),
    Backing.find({ isActive: true }).sort({ title: 1 }).select("-__v"),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        categories,
        coverages,
        borders,
        backings,
      },
      "Custom Order options fetched successfully",
    ),
  );
});

export { customOrderOptions };
