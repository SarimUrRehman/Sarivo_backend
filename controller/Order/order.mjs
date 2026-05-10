import Order from "../../model/Order/order.mjs";
import Product from "../../model/Products/product.mjs";
import Cart from "../../model/Cart/cart.mjs";

// -------------------- CREATE ORDER --------------------
export const CreateOrder = async (req, res) => {
  try {
    const {
      buyerId,
      products,
      promoCode,
      discount = 0,
      shippingAddress,
      paymentMethod,
    } = req.body;

    if (!buyerId || !products?.length || !paymentMethod) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const TAX_PERCENT = 8;
    let subtotal = 0;
    let sellerIds = new Set();

    for (const item of products) {
      const product = await Product.findById(item.productId).select("price sellerId");

      if (!product) {
        return res.status(404).json({
          message: `Product not found: ${item.productId}`,
        });
      }

      subtotal += product.price * item.quantity;
      sellerIds.add(product.sellerId.toString());
    }

    const taxAmount = (subtotal * TAX_PERCENT) / 100;
    const totalAmount = subtotal + taxAmount;
    const finalAmount = Math.max(totalAmount - discount, 0);

    const NewOrder = new Order({
      buyerId,
      sellerId: [...sellerIds], // auto from DB
      products,
      subtotal,
      taxPercent: TAX_PERCENT,
      taxAmount,
      discount,
      totalAmount,
      finalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus: "pending",
      status: "processing",
    });

    const savedOrder = await NewOrder.save();
    
    await Cart.findOneAndUpdate(
      { userId: buyerId },
      {
        items: [],
        subTotal: 0,
        tax: 0,
        discountAmount: 0,
        finalPrice: 0,
      }
    );

    const populatedOrder = await Order.findById(savedOrder._id)
      .populate("buyerId", "username email")
      .populate("sellerId", "username email")
      .populate("products.productId", "title price");

    res.status(201).json({
      message: "Order created successfully",
      order: populatedOrder,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};


// -------------------- GET ALL ORDERS --------------------
export const GetAllOrder = async (req, res) => {
  try {
    const AllOrders = await Order.find()
      .populate("buyerId", "username email")
      .populate("sellerId", "username email")
      .populate("products.productId", "title price");
    res.status(200).json({
      message: "View Orders successfully",
      orders: AllOrders,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// -------------------- GET ORDER BY ID --------------------
export const GetOrderById = async (req, res) => {
  const { id } = req.params;

  try {
    const FindOrder = await Order.findById(id)
      .populate("buyerId", "username email")
      .populate("sellerId", "username email")
      .populate("products.productId", "title price");

    if (!FindOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Order by id",
      order: FindOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// -------------------- GET ORDERS BY BUYER --------------------
export const GetOrdersByBuyer = async (req, res) => {
  try {
    const buyerId = req.user.id;

    const orders = await Order.find({ buyerId })
      .populate("sellerId", "username email")
      .populate("products.productId", "title price imageUrl");

    res.status(200).json({
      message: "Orders by buyer",
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const GetOrdersBySeller = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { id: userId, role } = req.user;

    // Allow only the same seller or an admin
    if (role !== "admin" && userId !== sellerId) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Fetch orders that include this seller
    const orders = await Order.find({
      sellerId: sellerId
    })
      .populate("sellerId", "username email")
      .populate("buyerId", "username email")
      .populate("products.productId", "title price sellerId rating")
      .populate({
        path: "transactionId",
        select: "amount commissionAmount paymentMethod status createdAt",
      });

    const filteredOrders = orders.map((order) => {
  const sellerProducts = order.products.filter(
    (item) => item.productId.sellerId.toString() === sellerId.toString()
  );

  // ✅ Seller-only totals
  const productAmount = sellerProducts.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const commissionAmount = productAmount * 0.1; // example 10% commission
  const netAmount = productAmount - commissionAmount;

  return {
    ...order._doc,
    products: sellerProducts,
    productAmount,
    commissionAmount,
    netAmount,
  };
});
    res.status(200).json({
      message: "Orders by seller with details",
      orders: filteredOrders,
    });
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


// -------------------- UPDATE ORDER STATUS --------------------
export const UpdateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatus = ["processing", "shipped", "delivered", "cancelled", "refunded"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid Status" });
  }

  try {
    const FindOrderStatus = await Order.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    );
    if (!FindOrderStatus) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.status(200).json({
      message: "Order Status Updated",
      order: FindOrderStatus,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// -------------------- UPDATE PAYMENT STATUS --------------------
export const UpdatePaymentStatus = async (req, res) => {
  const { id } = req.params;
  const { paymentStatus, transactionId } = req.body;

  const allowedStatus = ["pending", "paid", "refunded"];
  if (!allowedStatus.includes(paymentStatus)) {
    return res.status(400).json({ error: "Invalid Payment Status" });
  }

  try {
    const FindPaymentStatus = await Order.findByIdAndUpdate(
      id,
      {
        $set: {
          paymentStatus,
          transactionId: transactionId || null,
          paidAt: paymentStatus === "paid" ? new Date() : null,
        },
      },
      { new: true }
    );

    if (!FindPaymentStatus) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.status(200).json({
      message: "Payment Status Updated",
      order: FindPaymentStatus,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
