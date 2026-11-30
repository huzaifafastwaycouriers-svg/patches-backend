import { Router } from "express";
import {
  getBackings,
  addBacking,
  updateBacking,
  activeDeactiveBacking,
  deleteBacking,
} from "../controllers/backing.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router
  .route("/admin/backings")
  .get(getBackings)
  .post(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    addBacking,
  );

router
  .route("/admin/backings/active-deactive/:backingSlug")
  .patch(verifySuperAdminJWT, activeDeactiveBacking);

router
  .route("/admin/backings/:backingSlug")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    updateBacking,
  )
  .delete(verifySuperAdminJWT, deleteBacking);

export default router;
