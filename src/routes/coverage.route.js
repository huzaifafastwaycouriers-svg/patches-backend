import { Router } from "express";
import {
  getCoverages,
  addCoverage,
  updateCoverage,
  activeDeactiveCoverage,
  deleteCoverage,
} from "../controllers/coverage.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router
  .route("/admin/coverages")
  .get(verifySuperAdminJWT, getCoverages)
  .post(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    addCoverage,
  );

router
  .route("/admin/coverages/active-deactive/:coverageSlug")
  .patch(verifySuperAdminJWT, activeDeactiveCoverage);

router
  .route("/admin/coverages/:coverageSlug")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    updateCoverage,
  )
  .delete(verifySuperAdminJWT, deleteCoverage);

export default router;
