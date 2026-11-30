import { Router } from "express";
import {
  createGallery,
  deleteGallery,
  getGalleries,
  updateGallery,
} from "../controllers/gallery.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router
  .route("/admin/galleries")
  .post(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    createGallery,
  )
  .get(getGalleries);

router
  .route("/admin/galleries/:galleryId")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    updateGallery,
  )
  .delete(verifySuperAdminJWT, deleteGallery);

export default router;
