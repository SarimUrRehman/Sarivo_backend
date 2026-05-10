import mongoose from "mongoose";

const CartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
      sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", required: true },
      categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
      quantity: { type: Number, default: 1 },
      tax: { type: Number, default: 1 },
      price: { type: Number, required: true },
    }
  ],

  subTotal: { type: Number, default: 0 },

  promoCode: { type: String, default: null },

  discountAmount: { type: Number, default: 0 },

  finalPrice: { type: Number, default: 0 },

  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model('Cart', CartSchema);
