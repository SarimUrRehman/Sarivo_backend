import mongoose from "mongoose";
import Product from "../../model/Products/product.mjs";
export const InsertProduct = async (req, res) => {
  try {
    const { title, description, price, categoryId, brandId, imageUrl , rating } = req.body;
    const sellerId = req.user.id; 

    if (!title || !description || price == null || !categoryId || !brandId || !imageUrl) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingProd = await Product.findOne({ title, sellerId });
    if (existingProd) {
      return res.status(422).json({ message: "Product already exists for this seller" });
    }

    const newProd = new Product({
      title,
      description,
      price,
      sellerId,
      brandId,
      categoryId,
      imageUrl,
      rating: rating || 0,
    });

    const savedProd = await newProd.save();

    res.status(201).json({
      message: "Product inserted successfully",
      product: savedProd,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};
export const GetProduct = async (req, res) => {
  try {
    const {
      categoryId,
      sellerId,
      brandId,
      minPrice,
      maxPrice,
      sort,
      search,
      page = 1,
      limit = 10
    } = req.query;

    
    let filter = {};
    if (categoryId) filter.categoryId = categoryId;
    if (sellerId) filter.sellerId = sellerId;
    if (brandId) filter.brandId = brandId;

    if (minPrice && maxPrice) {
      filter.price = { $gte: Number(minPrice), $lte: Number(maxPrice) };
    } else if (minPrice) {
      filter.price = { $gte: Number(minPrice) };
    } else if (maxPrice) {
      filter.price = { $lte: Number(maxPrice) };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    let sortOption = { createdAt: -1 }; // default newest
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const TotalProducts = await Product.countDocuments(filter);

    res.status(200).json({
      message: "Products Fetch Successfully",
      TotalProducts,
      totalPages: Math.ceil(TotalProducts / limit),
      currentPage: Number(page),
      products
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
};

export const GetProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid Product ID"
      });
    }

    const product = await Product
      .findById(id)
      .populate("categoryId", "name");

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Fetch Product By Id",
      product
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
export const UpdateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      price,
      sellerId,
      categoryId,
      brandId,
      imageUrl,
      rating,
      status
    } = req.body;

    const user = req.user;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product Not Found" });
    }

    // ✅ Seller can only update his own product
    if (user.role === "seller" && product.sellerId.toString() !== user.id) {
      return res.status(403).json({ error: "Unauthorized to update this product" });
    }

    // ✅ Common fields both can update
    if (title) product.title = title;
    if (price) product.price = price;
    if (description) product.description = description;
    if (imageUrl) product.imageUrl = imageUrl;
    if (brandId) product.brandId = brandId;
    if (categoryId) product.categoryId = categoryId;

    // ✅ Only admin can update these fields
    if (user.role === "admin") {
      if (sellerId) product.sellerId = sellerId;
      if (status) product.status = status;
      if (rating !== undefined) product.rating = rating;
    }

    const savedProduct = await product.save();

    res.status(200).json({
      message: "Product Updated Successfully",
      product: savedProduct,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


export const DeleteProd = async (req, res) => {
  const { id } = req.params;

  try {
    const removedProd = await Product.findByIdAndDelete(id);

    if (!removedProd) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const GetProdBySeller = async (req, res) => {
  console.log("Reached GetProdBySeller endpoint");
  console.log("Seller ID:", req.user?.id);

  try {
    

    const sellerId = req.user?.id; //Coming from authMiddleware

    if (!sellerId) {
      return res.status(400).json({ message: "Seller ID not found in token" });
    }

    const products = await Product.find({ sellerId });

    console.log("Found products:", products.length);

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found for this seller" });
    }

    res.status(200).json({
      message: "Products fetched successfully",
      products,
    });

  } catch (error) {
    console.error("Error in GetProdBySeller:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



export const GetProductBySubCategoryId = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Extract query parameters for filtering
    const {
      search,           // Search query
      minPrice,         // Minimum price
      maxPrice,         // Maximum price
      minRating,        // Minimum rating
      brands,           // Comma-separated brand names
      inStock,          // Boolean - only in-stock items
      sortBy,           // Sort field: 'price', 'rating', 'createdAt', 'title'
      sortOrder,        // Sort order: 'asc' or 'desc'
      page = 1,         // Pagination - page number
      limit = 20        // Pagination - items per page
    } = req.query;

    // Build filter object
    let filter = { categoryId: id };

    // Search filter (title, description, brand)
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    
    

    

    // Build sort object
    let sort = {};
    if (sortBy) {
      const order = sortOrder === 'desc' ? -1 : 1;
      
      switch(sortBy) {
        case 'price':
          sort.price = order;
          break;
        case 'rating':
          sort.rating = order;
          break;
        case 'createdAt':
        case 'newest':
          sort.createdAt = order;
          break;
        case 'title':
        case 'name':
          sort.title = order;
          break;
        default:
          // Default sort by featured/createdAt
          sort.createdAt = -1;
      }
    } else {
      // Default sort
      sort.createdAt = -1;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query with pagination
    const products = await product
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(); // Use lean() for better performance

    // Get total count for pagination
    const totalProducts = await product.countDocuments(filter);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalProducts / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    // Return response
    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts,
        productsPerPage: parseInt(limit),
        hasNextPage,
        hasPrevPage
      },
      filters: {
        search,
        priceRange: { min: minPrice, max: maxPrice },
        
      
        inStock: inStock === 'true',
        sortBy,
        sortOrder
      }
    });

  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ 
      success: false,
      message: "Internal Server Error",
      error: error.message 
    });
  }
};


export const GetProductsByCategories = async (req, res) => {
  try {
    let { categoryIds } = req.query; 
    
    // Extract query parameters
    const {
      search,
      minPrice,
      maxPrice,
      sortBy,
      sortOrder,
      page = 1,
      limit = 20
    } = req.query;
    console.log(categoryIds);

    if (typeof categoryIds === 'string') {
  categoryIds = categoryIds
    .split(',')
    .map(id => id.trim())
    .filter(id => mongoose.Types.ObjectId.isValid(id));
}


    // Validate categoryIds
    if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Category IDs array is required"
      });
    }

    // Build filter object
    let filter = { 
      categoryId: { $in: categoryIds } ,
      status: "active"
    };

    // Apply same filters as single category
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    let sort = {};
    if (sortBy) {
      const order = sortOrder === 'desc' ? -1 : 1;
      switch(sortBy) {
        case 'price': sort.price = order; break;
        case 'createdAt':
        case 'newest': sort.createdAt = order; break;
        case 'title':
        case 'name': sort.title = order; break;
        default: sort.createdAt = -1;
      }
    } else {
      sort.createdAt = -1;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const products = await Product
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts,
        productsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      },
      filters: {
        categoryIds,
        search,
        priceRange: { min: minPrice, max: maxPrice },
        sortBy,
        sortOrder
      }
      
    });
    

  } catch (error) {
    console.error("Error fetching products by categories:", error);
    res.status(500).json({ 
      success: false,
      message: "Internal Server Error",
      error: error.message 
    });
  }
};


// Get price range for a category (useful for filter slider)
export const GetPriceRangeByCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const priceStats = await product.aggregate([
      { $match: { categoryId: id } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          avgPrice: { $avg: '$price' }
        }
      }
    ]);

    if (priceStats.length === 0) {
      return res.status(200).json({
        success: true,
        priceRange: { min: 0, max: 0, avg: 0 }
      });
    }

    res.status(200).json({
      success: true,
      priceRange: {
        min: Math.floor(priceStats[0].minPrice),
        max: Math.ceil(priceStats[0].maxPrice),
        avg: Math.round(priceStats[0].avgPrice)
      }
    });

  } catch (error) {
    console.error("Error fetching price range:", error);
    res.status(500).json({ 
      success: false,
      message: "Internal Server Error",
      error: error.message 
    });
  }
};

// Get filter options for a category (brands, price range, ratings)
export const GetFilterOptions = async (req, res) => {
  try {
    const { id } = req.params;

    

    // Get price range
    const priceStats = await product.aggregate([
      { $match: { categoryId: id } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    // Get rating distribution
    const ratingDistribution = await product.aggregate([
      { $match: { categoryId: id, rating: { $exists: true } } },
      {
        $group: {
          _id: { $ceil: '$rating' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    const priceRange = priceStats.length > 0 
      ? {
          min: Math.floor(priceStats[0].minPrice),
          max: Math.ceil(priceStats[0].maxPrice)
        }
      : { min: 0, max: 0 };

    res.status(200).json({
      success: true,
      filterOptions: {
        
        priceRange,
        ratingDistribution: ratingDistribution.map(r => ({
          rating: r._id,
          count: r.count
        }))
      }
    });

  } catch (error) {
    console.error("Error fetching filter options:", error);
    res.status(500).json({ 
      success: false,
      message: "Internal Server Error",
      error: error.message 
    });
  }
};

export const GiveProductRating = async (req, res) => {
  try {
    const { id } = req.params; // product id
    const { rating } = req.body;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Initialize ratings array if missing
    if (!product.ratings) product.ratings = [];

    // check if user already rated
    const existingRating = product.ratings.find(
      (r) => r.userId.toString() === userId
    );

    if (existingRating) {
      existingRating.rating = rating; // update rating
    } else {
      product.ratings.push({ userId, rating });
    }

    // calculate average rating
    const totalRatings = product.ratings.length;
    const ratingSum = product.ratings.reduce((sum, r) => sum + r.rating, 0);
    product.rating = ratingSum / totalRatings; // save average

    await product.save();

    res.status(200).json({
      message: "Rating submitted successfully",
      rating: product.rating,
      totalRatings
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
export default {
  GetProductBySubCategoryId,
  GetProductsByCategories,
  GetFilterOptions
};