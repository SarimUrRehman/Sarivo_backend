import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    maxlength: [50, "Product title cannot exceed 50 characters"]
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    maxlength: [250, "Description cannot exceed 250 characters"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"]
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["pendingApproval", "active", "rejected", "removed"],
    default: "pendingApproval"
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true
  },
  brandId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Brand"
  },
  ratings: [
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rating: { type: Number, min: 1, max: 5 }
  }
],
rating: {  // average rating
  type: Number,
  default: 0
},
  imageUrl: {
    type: String,
    default: ""
  }
}, { timestamps: true });

export default mongoose.model("Product", ProductSchema);
