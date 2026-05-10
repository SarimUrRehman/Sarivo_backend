import express from "express";
import { createPromotion , ActivePromotion ,ApplyPromotion ,DeletePromotionDetail ,GetAllPromotion , GetPromotionById ,UpdatePromotionDetail} from "../controller/Promotion/promotion.mjs";
import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";
const router = express.Router();

// ✅ Only Admin can manage promotions
router.post("/create-promotion", authMiddleware, authorizedRole("admin"), createPromotion);
router.get("/getAllPromotion", authMiddleware, authorizedRole("admin"), GetAllPromotion);
router.get("/getPromotionById/:id", authMiddleware, authorizedRole("admin"), GetPromotionById);
router.put("/updatePromotion/:id", authMiddleware, authorizedRole("admin"), UpdatePromotionDetail);
router.delete("/deletePromotion/:id", authMiddleware, authorizedRole("admin"), DeletePromotionDetail);
router.get("/activePromotion", authMiddleware, authorizedRole("admin"), ActivePromotion);

// ✅ Buyer applies promotion at checkout
router.post("/applyPromotion", authMiddleware, authorizedRole("buyer"), ApplyPromotion);

export default router;
