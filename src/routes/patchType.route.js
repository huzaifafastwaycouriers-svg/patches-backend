import { Router } from "express";
import {
  getEachPatchTypeData,
  getPatchTypeById,
  getPatchTypes,
  updatePatchType,
  updatePatchTypePricingChart,
} from "../controllers/patchType.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router
  .route("/admin/patch-types/pricing-chart")
  .patch(verifySuperAdminJWT, updatePatchTypePricingChart);

router
  .route("/admin/patch-types/:patchTypeId")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "coverImage", maxCount: 1 }]),
    updatePatchType,
  )
  .get(verifySuperAdminJWT, getPatchTypeById);

router.route("/patch-types").get(getPatchTypes);
router.route("/patch-type/:patchTypeSlug").get(getEachPatchTypeData);

export default router;
