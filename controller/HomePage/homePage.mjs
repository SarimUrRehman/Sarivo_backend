import Homepage from "../../model/HomePage/homePageSchema.mjs";

export const CreateHomepageConfig = async (req , res)=>{
    try {
       const {banners , featuredProducts , featuredCategories , featuredSellers , newArrivals , trendingNow} = req.body;
       const newConfig = new Homepage({
        banners ,
        featuredProducts,
        featuredCategories,
        featuredSellers,
        newArrivals,
        trendingNow
       });

       const save = await newConfig.save();
       res.status(201).json({message:"Home page config successfully",
        Homepage:save
       });

    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal Server Error"});
    }
}

export const GetHomepageConfig = async (req, res) => {
  console.log("➡️ Reached GetHomepageConfig endpoint");

  try {
    console.log("Querying homepage...");
    const homepage = await Homepage.findOne()
      .populate("featuredProducts", "title price rating imageUrl sellerId categoryId")
      .populate("featuredCategories", "name imageUrl parentCategory")
      .populate("featuredSellers", "username avatar")
      .populate("newArrivals", "title price imageUrl rating sellerId  categoryId")      
      .populate("trendingNow", "title price rating imageUrl sellerId categoryId"); 

    console.log("Homepage query result:", homepage);

    if (!homepage) {
      console.log("⚠️ No homepage found");
      return res.status(404).json({ error: "Homepage config not found" });
    }

    res.status(200).json({ 
      message: "Homepage config fetched successfully", 
      homepage 
    });
  } catch (error) {
    console.error("❌ Error in GetHomepageConfig:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const UpdateHomepageConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    console.log("🧩 Incoming updateData:", JSON.stringify(req.body, null, 2));
 
    const page = await Homepage.findByIdAndUpdate(
      id,
      { $set: updateData }, // <-- directly set the fields
      { new: true }
    )
      .populate("featuredProducts", "title price imageUrl")
      .populate("featuredCategories", "name imageUrl")
      .populate("featuredSellers", "username avatar");

    if (!page) {
      return res.status(404).json({ error: "Homepage not found" });
    }

    res.status(200).json({
      message: "Homepage config updated successfully",
      homepage: page, // <-- return the updated document
    });
  } catch (error) {
    console.error("Error updating homepage:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const DeleteHomepageConfig = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Homepage.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Homepage config not found" });
    }

    res.status(200).json({ message: "Homepage config deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getHomepageById = async(req , res)=>{
  try {
    const {id} = req.params;

    const homepage = await Homepage.findById(id);
    if(!homepage){
      return res.status(404).json({message:"Homepage Not Found"});
    }

    res.status(200).json({message:"Fetch Homepage By Id" , homepage});
  } catch (error) {
    console.log(error);
    res.status(500).json({error:"Internal Server Error"});
  }
}