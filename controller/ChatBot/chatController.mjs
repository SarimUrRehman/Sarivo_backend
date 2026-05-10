import Product from "../../model/Products/product.mjs";
import Order from "../../model/Order/order.mjs";
import { extractSearchFilters } from "../../services/geminiSearch.mjs";

function normalizeWord(text) {
  if (!text) return text;

  const map = {
    pant: ["pant", "pants", "baggy", "jeans", "chinos"],
    watch: ["watch", "watches"],
    shirt: ["shirt", "shirts"],
    shoe: ["shoe", "shoes", "sneakers", "sandels"],
    jacket: ["coat", "jackets" , "hoodie" , "zipper"],
    dress: ["dresses" , "frock"],
  };

  const words = text.toLowerCase().split(" ");

  for (const word of words) {
    for (const key in map) {
      if (map[key].includes(word)) {
        return key;
      }
    }
  }

  return text;
}

export const chatController = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        reply: "Please type a message.",
        products: []
      });
    }

    // 1️⃣ Extract AI filters
    const filters = await extractSearchFilters(message);
    filters.search = normalizeWord(filters.search);
    filters.category = normalizeWord(filters.category);

    let reply = "";
    let products = [];

    // ==============================
    // PRODUCT SEARCH
    // ==============================
    if (filters.intent === "product_search" || filters.search) {

      const query = { status: "active" };

      if (filters.search) {
  query.$or = [
    { title: { $regex: filters.search, $options: "i" } },
    { description: { $regex: filters.search, $options: "i" } },
    { category: { $regex: filters.search, $options: "i" } }
  ];
}

      if (filters.brandId) {
        query.brandId = filters.brandId;
      }

      if (filters.categoryId) {
        query.categoryId = filters.categoryId;
      }

      if (filters.minPrice || filters.maxPrice) {
        query.price = {};
        if (filters.minPrice) query.price.$gte = filters.minPrice;
        if (filters.maxPrice) query.price.$lte = filters.maxPrice;
      }

      let sortOption = { createdAt: -1 };

      if (filters.sort === "price_asc") sortOption = { price: 1 };
      if (filters.sort === "price_desc") sortOption = { price: -1 };
      if (filters.sort === "oldest") sortOption = { createdAt: 1 };

      const dbProducts = await Product.find(query)
        .sort(sortOption)
        .limit(5);

      products = dbProducts.map((p) => ({
        title: p.title,
        price: p.price,
        image: p.images?.[0] || "",
        url: `/product/${p._id}`
      }));

      if (products.length === 0) {
        reply = "Sorry, I couldn't find matching products.";
      } else {
        reply = `Here are some products you might like.`;
      }
    }

    // ==============================
    // ORDER TRACKING
    // ==============================
    else if (filters.intent === "order_tracking" && filters.orderId) {

      const order = await Order.findById(filters.orderId)
        .populate("products.productId", "title price");

      if (!order) {
        reply = "I couldn't find that order. Please check the order ID.";
      } else {
        reply = `Your order is currently **${order.status}**.`;
      }
    }

    // ==============================
    // FAQ
    // ==============================
    else if (filters.intent === "faq") {

      if (filters.search?.includes("return")) {
        reply = "You can return products within 7 days of delivery.";
      }

      else if (filters.search?.includes("shipping")) {
        reply = "Shipping usually takes 3–5 business days.";
      }

      else if (filters.search?.includes("payment")) {
        reply = "We support credit card, debit card, and cash on delivery.";
      }

      else {
        reply = "How can I assist you today?";
      }
    }

    // ==============================
    // DEFAULT RESPONSE
    // ==============================
    else {
      reply = "I can help you find products, deals, or track your orders. What are you looking for?";
    }

    // ==============================
    // SEND RESPONSE
    // ==============================
    res.json({
      reply,
      products
    });

  } catch (error) {
    console.error("Chatbot error:", error);

    res.status(500).json({
      reply: "Something went wrong. Please try again later.",
      products: []
    });
  }
};