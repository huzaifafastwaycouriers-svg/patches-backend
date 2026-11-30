import { Router } from "express";
import {
  createOrderIssue,
  getOrderIssueById,
  getOrderIssues,
  updateOrderIssueStatus,
} from "../controllers/orderIssue.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.post(
  "/order-issues",
  upload.fields([{ name: "images", maxCount: 6 }]),
  createOrderIssue,
);
router.get("/admin/order-issues", verifySuperAdminJWT, getOrderIssues);
router.get(
  "/admin/order-issues/:orderIssueId",
  verifySuperAdminJWT,
  getOrderIssueById,
);
router.patch(
  "/admin/order-issues/:orderIssueId/status",
  verifySuperAdminJWT,
  updateOrderIssueStatus,
);

export default router;
