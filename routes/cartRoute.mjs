import express from "express";
import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";
import {
  AddToCart,
  GetCart,
  ClearCart,
  DeleteCartItem,
  applyPromoToCart,
  UpdateCartItem
  

} from "../controller/Cart/cart.mjs";

const router = express.Router();

// 🛒 Add product to cart (Buyer only)
router.post("/", authMiddleware, authorizedRole("buyer"), AddToCart);

// 🛒 Get logged-in user's cart
router.get("/", authMiddleware, authorizedRole("buyer"), GetCart);

router.put("/promoToCart", applyPromoToCart);

// 🛒 Update quantity of a product inside cart
router.put("/:cartId/item/:productId", authMiddleware, authorizedRole("buyer"), UpdateCartItem);

// 🗑 Delete specific item from cart
router.delete("/:cartId/item/:productId", authMiddleware, authorizedRole("buyer"), DeleteCartItem);

// 🛒 Clear cart (remove all items of cartId)
router.delete("/clear/:id", authMiddleware, authorizedRole("buyer"), ClearCart);

export default router;
