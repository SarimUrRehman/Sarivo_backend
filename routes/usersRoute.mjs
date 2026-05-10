import express from "express";
import {
  GetProfile,
  UpdateProfile,
  ChangePassword,
  updateAvatar,
  GetAllUser,
  UpdateUserRole,
  UpdateAccountStatus,
  DeleteUserAccount,
  GetUserById
} from "../controller/Users/userController.mjs";

import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";

const router = express.Router();


//   User self-management
 
router.get("/profile", authMiddleware, GetProfile);
router.put("/profile", authMiddleware, UpdateProfile);
router.put("/profile/avatar/:id", authMiddleware, updateAvatar);
router.put("/profile/change-password/:id", authMiddleware, ChangePassword);
router.delete("/profile", authMiddleware, DeleteUserAccount); // self delete


// Admin-only user management

router.get(
  "/",
  authMiddleware,
  authorizedRole("admin"),
  GetAllUser
);
router.get(
  "/:userId",
  authMiddleware,
  authorizedRole("admin"),
  GetUserById
);

router.put(
  "/:userId/role",
  authMiddleware,
  authorizedRole("admin"),
  
  UpdateUserRole,
  (req , res)=>{
    res.send("updated");
  }
);

router.put(
  "/:userId/status",
  authMiddleware,
  authorizedRole("admin"),
  UpdateAccountStatus
);

router.delete(
  "/:userId",
  authMiddleware,
  authorizedRole("admin"),
  DeleteUserAccount
);

export default router;
