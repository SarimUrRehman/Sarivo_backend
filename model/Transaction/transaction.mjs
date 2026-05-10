import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order", // ✅ match your Order model
      required: true,
    },
    amount: {
      type: Number,
      default:""
    },
    commissionAmount: {
      type: Number,
      default:""
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "card", "wallet"],
      required: true,
    },
    status: {
      type: String,
      enum: ["success", "failed", "refunded"],
      default: "failed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", TransactionSchema);
