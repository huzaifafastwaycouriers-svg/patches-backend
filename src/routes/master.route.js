import { Router } from "express";
import { customOrderOptions } from "../controllers/master.controller.js";

const router = Router();

router.get("/enquiry/options", customOrderOptions);

export default router;
