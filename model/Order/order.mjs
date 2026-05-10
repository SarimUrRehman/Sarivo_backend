import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ✅ Multi-seller support
    sellerId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],

    promoCode: {
      type: String,
      default: null,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ✅ Clear financial breakdown
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    taxPercent: {
      type: Number,
      default: 1,
      min: 0,
      max: 100,
    },

    taxAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    shippingAmount: {
      type: Number,
      default:0
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    finalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: String,
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: {
        type: String,
        enum: ["Pakistan", "UAE", "India", "Bangladesh", "USA"],
        default: "Pakistan",
      },
    },

    status: {
      type: String,
      enum: ["processing", "shipped", "delivered", "cancelled"],
      default: "processing",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "card", "wallet"],
      required: true,
    },

    transactionId: String,
    paidAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
