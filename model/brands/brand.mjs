import mongoose from "mongoose";

const brandSchema = new mongoose.Schema({
  brandName: {
    type: String,
    required: [true, "brand name is required"],
    trim: true,
    unique: true,  // ✅ ek hi brand name dobara na aaye
    maxlength: [50, "Brand name cannot exceed 50 characters"]
  },
  brandLogo: {   // ❌ aapne brandlogo likha tha, camelCase follow karna better hai
    type: String,
    default: ""
  },
  status: {      // ✅ extra field add karna useful hai (active/inactive)
    type: Boolean,
    default: true
  }
}, {
  timestamps: true // ✅ createdAt & updatedAt automatically add ho jayein
});

export default mongoose.model("Brand", brandSchema);
