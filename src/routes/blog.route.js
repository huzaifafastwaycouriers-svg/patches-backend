import { Router } from "express";
import {
  createBlogs,
  getBlogs,
  getEachBlog,
  updateBlogById,
} from "../controllers/blog.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router
  .route("/admin/blogs")
  .post(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    createBlogs,
  );

router.route("/blogs").get(getBlogs);
router.route("/blogs/:blogId").get(getEachBlog);
router
  .route("/admin/blogs/:blogId")
  .put(
    verifySuperAdminJWT,
    upload.fields([{ name: "image", maxCount: 1 }]),
    updateBlogById,
  );

export default router;
