import { Router } from "express";
import {
  getPageSections,
  savePageSection,
} from "../controllers/cms.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.get("/cms/:slug", getPageSections);

router.put(
  "/admin/cms/:slug/:sectionType",
  verifySuperAdminJWT,
  upload.any(),
  savePageSection,
);

export default router;
