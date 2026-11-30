import { Router } from "express";
import {
  getCategories,
  // addCategory,
  // updateCategory,
  activeDeactiveCategory,
  // deleteCategory,
  getCategoriesWithSubCat,
} from "../controllers/category.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
const router = Router();

router.route("/admin/categories").get(verifySuperAdminJWT, getCategories);
// .post(
//   verifySuperAdminJWT,
//   upload.fields([{ name: "image", maxCount: 1 }]),
//   addCategory,
// );

router
  .route("/admin/categories/active-deactive/:categorySlug")
  .patch(verifySuperAdminJWT, activeDeactiveCategory);

router.route("/admin/categories/:categorySlug");
// .put(
//   verifySuperAdminJWT,
//   upload.fields([{ name: "image", maxCount: 1 }]),
//   updateCategory,
// )
// .delete(verifySuperAdminJWT, deleteCategory);

router.route("/categories-with-subcategories").get(getCategoriesWithSubCat);

export default router;
