// controller/Favorite/favorite.mjs
import Favorite from "../../model/Favs/favorite.mjs";
import Product from "../../model/Products/product.mjs";

// Toggle favorite
export const toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) return res.status(400).json({ message: "ProductId is required" });

    const existing = await Favorite.findOne({ userId, productId });

    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({ message: "Removed from favorites", favorited: false });
    }

    await Favorite.create({ userId, productId });
    return res.status(200).json({ message: "Added to favorites", favorited: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get all favorites for a user
export const getUserFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const favorites = await Favorite.find({ userId }).populate("productId");
    res.status(200).json({ favorites });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Check if a product is favorited by a user
export const checkFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    const existing = await Favorite.findOne({ userId, productId });

    res.status(200).json({ favorited: !!existing });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const removeFavoriteController = async (req, res) => {
  try {
    const { favoriteId } = req.params;

    const favorite = await Favorite.findByIdAndDelete(favoriteId);

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Removed from favorites successfully"
    });

  } catch (error) {
    console.error("Remove favorite error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};