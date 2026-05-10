import mongoose from "mongoose";
import Category from "../../model/category/category.mjs";

// Create Category
export const CreateCategory = async (req, res) => {
  try {
    const { name, description, imageUrl, status, categoryType, parentCategory } = req.body;

    // basic required fields
    if (!name || !categoryType) {
      return res.status(400).json({ message: "name and categoryType are required" });
    }

    // validate sub-category parent
    if (categoryType === "sub") {
      if (!parentCategory) {
        return res.status(400).json({ message: "Parent category is required" });
      }

      if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
        return res.status(400).json({ message: "Invalid parent category ID" });
      }

      // make sure parent exists and is a "main" category
      const parent = await Category.findById(parentCategory);
      if (!parent) {
        return res.status(400).json({ message: "Parent category does not exist" });
      }
      if (parent.categoryType !== "main") {
        return res.status(400).json({ message: "Parent must be a MAIN category" });
      }
    }

    // unique name check
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(409).json({ error: "Category already exists" });
    }

    // create category
    const NewCategory = new Category({
      name,
      description,
      imageUrl,
      status,
      categoryType,
      parentCategory: categoryType === "sub" ? parentCategory : undefined,
    });

    const SavedCategory = await NewCategory.save();
    await SavedCategory.populate("parentCategory", "name _id");

    res.status(201).json({ message: "Category added successfully", category: SavedCategory });
  } catch (error) {
    console.error("CreateCategory Error:", error.message);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

// Get Category By ID
export const GetCategoryById = async (req ,res)=>{
  try {
    const {id} = req.params;
    const FindCategory = await Category.findById(id);
    if(!FindCategory){
      return res.status(404).json({error:"Category not found"});
    }
    res.status(200).json({message:"Category fetched successfully", category:FindCategory});
  } catch (error) {
    console.error(error)
    res.status(500).json({message:"Internal server error"});
  }
}

// Get All Main Categories
export const GetAllMainCategories = async (req ,res)=>{
  try {
    const categories = await Category.find({categoryType:"main"})
      .select("name description imageUrl status slug categoryType createdAt");
    
    if(categories.length === 0){
      return res.status(404).json({ message: "No main categories found" });
    }

    res.status(200).json({message:"Main categories fetched successfully", categories});
  } catch (error) {
    console.error(error)
    res.status(500).json({message:"Internal server error"});
  }
}

// Get All Sub Categories
export const GetAllSubCategories = async (req, res) => {
  try {
    const categories = await Category.find({ categoryType: "sub" })
      .populate("parentCategory", "name")
      .select("name description imageUrl status slug categoryType parentCategory createdAt");

    if(categories.length === 0){
      return res.status(404).json({ message: "No sub-categories found" });
    }

    res.status(200).json({message: "Sub-categories fetched successfully", categories});
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get All Categories (with filters)
export const GetAllCategories = async (req, res) => {
  try {
    const { status, search, sort ,  categoryType } = req.query;
    let filter = {};

    if (status && status.trim() !== "") {
  filter.status = status.toLowerCase(); // normalize
}


    if (categoryType) filter.categoryType = categoryType;

     let sortOption = { createdAt: -1 };
    if (sort === "asc") sortOption = { createdAt: 1 };
    if (sort === "desc") sortOption = { createdAt: -1 };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    const categories = await Category.find(filter).populate("parentCategory", "name").sort(sortOption);
    res.status(200).json({ message: "Categories fetched successfully", categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server error" });
  }
};

// Update Category
export const UpdateCategory = async (req, res) => {
  const { id } = req.params;
  let data = { ...req.body };

  try {
    // 🛠️ Fix: prevent empty string from being cast to ObjectId
    if (data.parentCategory === "" || data.parentCategory === undefined) {
      data.parentCategory = null; // or delete data.parentCategory;
    }

    const update = await Category.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!update) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({
      message: "Category updated successfully",
      category: update,
    });
  } catch (error) {
    console.error("UpdateCategory error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


// Delete Category
export const DeleteCategory = async (req , res) =>{
  const {id} = req.params;
  try {
    const deleted = await Category.deleteOne({_id:new mongoose.Types.ObjectId(id)});
    if(deleted.deletedCount === 0 ){
      return res.status(404).json({message:"Category not found"});
    }
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({message:"Internal server error"});
  }
}

// Update Category Status
export const UpdateCategoryStatus = async (req ,res)=>{
  try {
    const {id} = req.params;
    const {status} = req.body;

    const updated = await Category.findByIdAndUpdate(id, {$set:{status}}, {new:true});
    if(!updated){
      return res.status(404).json({message:"Category not found"});
    }

    res.status(200).json({message:"Category status updated successfully", category:updated});
  } catch (error) {
    console.error(error);
    res.status(500).json({message:"Internal server error"});
  }
}

// Get Subcategories By Parent Category (MAIN Category)
export const GetSubcategoriesByParent = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid category ID" });
    }

    // Ensure parent is main category
    const parent = await Category.findById(id);
    if (!parent) {
      return res.status(404).json({ message: "Parent category not found" });
    }
    if (parent.categoryType !== "main") {
      return res.status(400).json({ message: "Category is not a MAIN category" });
    }

    // Fetch subcategories
    const subcategories = await Category.find({
      parentCategory: id,
      categoryType: "sub",
    });

    res.status(200).json({
      message: "Subcategories fetched successfully",
      subcategories,
    });

  } catch (error) {
    console.error("GetSubcategoriesByParent Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


