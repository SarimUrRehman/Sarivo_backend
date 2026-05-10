import { error } from "console";
import Brand from "../../model/brands/brand.mjs";
import Product from "../../model/Products/product.mjs";

export const createBrand = async (req ,res)=>{
    try {
        const {brandName , brandLogo} = req.body;
        
        if(!brandName || !brandLogo){
            return res.status(400).json({error:"Missing required fields"});
        }

        const ExistingBrand = await Brand.findOne({brandName , brandLogo});

        if(ExistingBrand){
            return res.status(422).json({error:"Brand already exist"});
        }

        const NewBrand = new Brand({
            brandName,
            brandLogo
        })
        const saved = await NewBrand.save();
        res.status(201).json({message:"Brand created successfully",
            Brand:saved
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}
export const GetAllBrand = async (req, res) => {
  try {
    const { status, search, sort } = req.query;
    let filter = {};

    // status filter
    if (status) filter.status = status === "true";

    // sort option
    let sortOption = { createdAt: -1 };
    if (sort === "asc") sortOption = { createdAt: 1 };
    if (sort === "desc") sortOption = { createdAt: -1 };

    // search filter
    if (search) {
      filter.$or = [
        { brandName: { $regex: search, $options: "i" } }
      ];
    }

    // final query
    const findBrand = await Brand.find(filter)
      .sort(sortOption)
      .select("brandName brandLogo status");

    if (!findBrand || findBrand.length === 0) {
      return res.status(404).json({ error: "No brands found" });
    }

    res.status(200).json({
      message: "All brands fetched successfully",
      brands: findBrand
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const GetBrandById = async(req ,res)=>{
    try {
        const {id} = req.params;
        
        const brands = await Brand.findById(id);

        if(!brands){
            res.status(404).json({error:"Brand not found"});
        }
        res.status(200).json({message:"Brand fetched by id",
            brands
        });
    } catch (error) {
       console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}
export const UpdateBrand = async (req , res)=>{
    try {
        const {id} = req.params;
        

        const update = await Brand.findByIdAndUpdate(id,
            {$set: req.body },
            {new: true}
        )
        const SavedData = await update.save();
        res.status(200).json({message:"Brand updated successfully",
            Brand:SavedData
        });
    } catch (error) {
       console.error(error);
       res.status(500).json({error:"Internal server error"});
    }
}

export const UpdateStatus = async (req ,res)=>{
    try {
        const {id} = req.params;
        const {status} = req.body;

        const brand = await Brand.findByIdAndUpdate(id,
            {$set:{status}},
            {new :true}
        )
        const SavedData = await brand.save();
        res.status(200).json({message:"Brand status updated successfully",
            Brand:SavedData
        })

    } catch (error) {
        console.error(error);
       res.status(500).json({error:"Internal server error"});
    }
}

export const DeleteBrand = async (req , res)=>{
    try {
        const {id} = req.params;

        const brand = await Brand.findByIdAndDelete(id);

        if(!brand){
            return res.status(404).json({error:"Brand not found"});
        }
        res.status(200).json({message:"Brand Deleted Sucessfully",
            brand
        });
        
    } catch (error) {
        console.error(error);
       res.status(500).json({error:"Internal server error"});
    }
}

export const ProdByBrand = async (req, res) => {
  try {
    const { brandId } = req.params; // from route /products/brand/:brandId
    const {
      minPrice,
      maxPrice,
      categoryId,
      status,
      sortBy = "createdAt", // default sort
      sortOrder = "desc",   // default desc
      page = 1,
      limit = 10,
    } = req.query;

    if (!brandId) {
      return res.status(400).json({ error: "BrandId is required" });
    }

    // Base filter
    const filter = { brandId };

    // Additional filters
    if (status) filter.status = status;
    if (categoryId) filter.categoryId = categoryId;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Sorting
    const sortOption = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(filter)
      .populate("sellerId", "username email")
      .populate("brandId", "brandName brandLogo")
      .populate("categoryId", "name")
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    // Count total for pagination info
    const totalProducts = await Product.countDocuments(filter);

    if (!products || products.length === 0) {
      return res.status(404).json({ error: "No products found for this brand" });
    }

    res.status(200).json({
      message: "Products fetched by brand successfully",
      total: totalProducts,
      page: Number(page),
      limit: Number(limit),
      products,
    });
  } catch (error) {
    console.error("ProdByBrand Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
