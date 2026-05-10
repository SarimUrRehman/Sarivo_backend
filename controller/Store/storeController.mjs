import Users from "../../model/Users/users.mjs";
import Store from "../../model/Store/store.mjs";
import Product from "../../model/Products/product.mjs";

// Create or Update Store
export const createStore = async (req, res) => {
  try {
    const { storeName, description, contactEmail, policies } = req.body;

    const existingStore = await Store.findOne({ sellerId: req.user.id });

    if (existingStore) {
      existingStore.storeName = storeName;
      existingStore.description = description;
      existingStore.contactEmail = contactEmail;
      existingStore.policies = policies;
      existingStore.status = "pending"; // reset if edited

      await existingStore.save();

      return res.json({ message: "Store updated successfully", store: existingStore });
    }

    const newStore = await Store.create({
      sellerId: req.user.id,
      storeName,
      description,
      contactEmail,
      policies,
    });

    res.status(201).json({ message: "Store created successfully", store: newStore });

  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const getMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ sellerId: req.user.id });

    res.json({ store });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ✅ Get all stores (Admin)
export const getAllStores = async (req, res) => {
  try {
    let { status = "", sort = "desc" } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;

    // Fetch stores with seller info
    const stores = await Store.find(query)
      .populate("sellerId", "email name") // fetch seller email & name
      .sort({ createdAt: sort === "asc" ? 1 : -1 });

    res.json({ stores });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};


export const updateStoreStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const store = await Store.findById(req.params.id);
    if (!store) return res.status(404).json({ message: "Store not found" });

    store.status = status;
    await store.save();

    if (status === "approved") {
      await Users.findByIdAndUpdate(store.sellerId, { isVerifiedSeller: true });
      await Product.updateMany({ sellerId: store.sellerId }, { status: "active" });
    }

    if (status === "rejected") {
      await Users.findByIdAndUpdate(store.sellerId, { isVerifiedSeller: false });
      await Product.updateMany({ sellerId: store.sellerId }, { status: "inactive" });
    }

    res.json({ message: "Store status updated", store });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
