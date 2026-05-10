// routes/favoriteRoutes.mjs
import express from "express";
import { toggleFavorite , checkFavorite , getUserFavorites , removeFavoriteController } from "../controller/Fav/favorite.mjs";
import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";

const router = express.Router();

router.post("/toggle", authMiddleware, toggleFavorite);
router.get("/user", authMiddleware, getUserFavorites);
router.get("/check/:productId", authMiddleware, checkFavorite);
router.delete("/:favoriteId", authMiddleware, removeFavoriteController);

export default router;