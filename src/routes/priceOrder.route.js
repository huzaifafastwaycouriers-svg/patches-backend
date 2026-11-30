import { Router } from "express";
import {
  createPriceOrder,
  getPriceOrderBySlug,
  getPriceOrders,
  updatePriceOrderStatus,
} from "../controllers/priceOrder.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.post(
  "/price-orders",
  upload.fields([{ name: "image", maxCount: 1 }]),
  createPriceOrder,
);
router.get("/price-orders", verifySuperAdminJWT, getPriceOrders);
router.get("/price-orders/:slug", verifySuperAdminJWT, getPriceOrderBySlug);
router.patch(
  "/price-orders/:slug/status",
  verifySuperAdminJWT,
  updatePriceOrderStatus,
);

export default router;
