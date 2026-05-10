import mongoose from "mongoose";

const HomePageSchema = new mongoose.Schema({
  banners: [
    {
      imageUrl: { type: String, required: true },
      link: { type: String }
    }
  ],
  featuredProducts: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Product" }
  ],
  featuredCategories: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Category" }
  ],
  featuredSellers: [
    { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  ],

  // ✅ New fields
  newArrivals: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Product" }
  ],
  trendingNow: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Product" }
  ]
}, { timestamps: true });

export default mongoose.model("Homepage", HomePageSchema);
