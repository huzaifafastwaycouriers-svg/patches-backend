import {
  getSubCategories,
  updateSubCategory,
  // createSubCategory,
  getEachSubCategoryData,
  getSubCategoryById,
} from "../controllers/subCategory.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { Router } from "express";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/admin/subcategories/:subcategoryId").put(
  verifySuperAdminJWT,
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  updateSubCategory,
);

router
  .route("/admin/subcategories/:categoryId")
  .get(verifySuperAdminJWT, getSubCategories);

router.route("/subcategory/:subcategorySlug").get(getEachSubCategoryData);

router
  .route("/admin/subcategory/:subcategoryId")
  .get(verifySuperAdminJWT, getSubCategoryById);
export default router;
