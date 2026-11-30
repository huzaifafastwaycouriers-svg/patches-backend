import { Router } from "express";
import {
  createFreeQoute,
  getFreeQoutes,
  updateFreeQouteStatus,
} from "../controllers/freeQoute.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router
  .route("/free-quote")
  .post(upload.fields([{ name: "image", maxCount: 1 }]), createFreeQoute);
router.route("/admin/free-quote").get(verifySuperAdminJWT, getFreeQoutes);
router
  .route("/admin/free-quote/:freeQouteId/status")
  .patch(verifySuperAdminJWT, updateFreeQouteStatus);

export default router;
