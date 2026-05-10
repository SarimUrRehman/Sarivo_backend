import Product from "../../model/Products/product.mjs";
import { extractSearchFilters } from "../../services/geminiSearch.mjs";
import { GetProduct } from "../Product/product.mjs";
import Category from "../../model/category/category.mjs";
import Brand from "../../model/brands/brand.mjs";

export const aiSearch = async (req, res) => {
  try {
    const { q } = req.query;

    const aiFilters = await extractSearchFilters(q);

    const queryParams = {};

    if (aiFilters.minPrice) queryParams.minPrice = aiFilters.minPrice;
    if (aiFilters.maxPrice) queryParams.maxPrice = aiFilters.maxPrice;
    if (aiFilters.search) queryParams.search = aiFilters.search;
    if (aiFilters.sort) queryParams.sort = aiFilters.sort;

    if (aiFilters.category) {
  const category = await Category.findOne({
    name: new RegExp(`${aiFilters.category}`, "i") 
  });
  if (category) queryParams.categoryId = category._id;
}


    if (aiFilters.brand) {
      const brand = await Brand.findOne({
        name: new RegExp(`^${aiFilters.brand}$`, "i")
      });
      if (brand) queryParams.brandId = brand._id;
    }

    // ✅ Pass filters directly instead of overwriting req.query
    return GetProduct({ query: queryParams }, res);

  } catch (err) {
    console.error("AI Search Error", err);
    res.status(500).json({ message: "AI search failed" });
  }
}
