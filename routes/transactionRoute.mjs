import express from "express";
import {
  CreateTransaction,
  DeleteTranscation,
  GetAllTransaction,
  GetTransactionById,
  TransByBuyer,
  TransBySeller,
  UpdateTranscation
} from "../controller/Transaction/Transaction.mjs";


import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";

const router = express.Router();



router.post("/", authMiddleware, authorizedRole("buyer"), CreateTransaction);

router.get("/", authMiddleware, authorizedRole("admin"), GetAllTransaction);

// ✅ specific routes first
router.get("/buyer/:buyerId", authMiddleware, authorizedRole("buyer", "admin"), TransByBuyer);
router.get("/seller", authMiddleware, authorizedRole("seller", "admin"), TransBySeller);

// ✅ keep this at the bottom
router.get("/:id", authMiddleware, GetTransactionById);

router.delete("/:id", authMiddleware, authorizedRole("admin"), DeleteTranscation);
export default router;
