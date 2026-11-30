import { Router } from "express";
import {
  getBorders,
  addBorder,
  updateBorder,
  activeDeactiveBorder,
  deleteBorder,
} from "../controllers/border.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router
  .route("/admin/borders")
  .get(verifySuperAdminJWT, getBorders)
  .post(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    addBorder,
  );

router
  .route("/admin/borders/active-deactive/:borderSlug")
  .patch(verifySuperAdminJWT, activeDeactiveBorder);

router
  .route("/admin/borders/:borderSlug")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    updateBorder,
  )
  .delete(verifySuperAdminJWT, deleteBorder);

export default router;
