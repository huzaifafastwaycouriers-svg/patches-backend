import { Router } from "express";
import {
  createContact,
  getContacts,
  updateContactStatus,
} from "../controllers/contact.controller.js";
import { verifySuperAdminJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/contact-us").post(createContact);
router.route("/admin/contact-us").get(verifySuperAdminJWT, getContacts);
router
  .route("/admin/contact-us/:contactId/status")
  .patch(verifySuperAdminJWT, updateContactStatus);

export default router;
