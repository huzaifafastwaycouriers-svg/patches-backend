import { Router } from "express";
import {
  createOrder,
  getOrderById,
  getOrders,
} from "../controllers/order.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.post(
  "/orders",
  upload.fields([{ name: "image", maxCount: 1 }]),
  createOrder,
);

router.get("/orders", getOrders);
router.get("/orders/:id", getOrderById);
export default router;
