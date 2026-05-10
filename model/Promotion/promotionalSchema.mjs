import mongoose from "mongoose";
import { type } from "os";

const promotionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: {
  type: String,
  required: true,
  unique: true,
  uppercase: true,
  trim: true
},

  discountType: {
    type: String,
    enum: ["percentage", "fixed"],
    required: true
  },
  discountValue: { type: Number, required: true },
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  appliesTo: {
    type: String,
    enum: ["all", "category", "product", "seller"],
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "appliesToRef"
  },
  appliesToRef: {
    type: String,
    enum: ["Category", "Product", "User"],
    required: function() {
      return this.appliesTo !== "all";
    }
  },
  status:{
    type: String,
    enum:["active" , "inactive"],
    default:"active"
  }
}, { timestamps: true });

export default mongoose.model("Promotion", promotionSchema);
