import { Router } from "express";
import {
  createUser,
  loginUser,
  changePassword,
  getUsers,
  // activeDeactiveUser,
  // changeOwnerPassword,
  // getUserDetails,
  // loginUser,
  // logoutUser,
  // refreshAccessToken,
  // updateUser,
} from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import {
  verifySuperAdminJWT,
  verifyUserJWT,
} from "../middleware/auth.middleware.js";

const router = Router();

router.route("/auth/user/sign-up").post(createUser);
router.route("/auth/user/login").post(loginUser);
router.route("/auth/user/change-password").patch(verifyUserJWT, changePassword);
router.route("/admin/get-users/all").get(verifySuperAdminJWT, getUsers);

// router.route("/admin/update-user/:slugId").patch(verifySuperAdminJWT, updateUser);
// router.route("/admin/get-user-details/:slugId").get(verifySuperAdminJWT, getUserDetails);

// router
//   .route("/owner/change-password")
//   .patch(verifyOwnerJWT, changeOwnerPassword);

// router
//   .route("/admin/active-deactive-user/:slugId")
//   .patch(verifySuperAdminJWT, activeDeactiveUser);

// router.route("/logout").post(verifySuperAdminJWT, logoutUser);
// router.route("/refresh-token").post(refreshAccessToken);

export default router;
