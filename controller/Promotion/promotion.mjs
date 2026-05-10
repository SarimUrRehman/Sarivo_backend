import Promotion from "../../model/Promotion/promotionalSchema.mjs";


export const createPromotion = async (req, res) => {
  try {
    let {
      title,
      code,
      discountType,
      discountValue,
      validFrom,
      validTo,
      appliesTo,
      targetId,
      appliesToRef
    } = req.body;

    // ✅ Basic validation
    if (!title || !code || !discountType || !discountValue || !validFrom || !validTo || !appliesTo) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ If "all", clear fields so MongoDB doesn’t validate them
    if (appliesTo === "all") {
      targetId = undefined;
      appliesToRef = undefined;
    }

    // ✅ If not "all", require valid target details
    if (appliesTo !== "all" && (!targetId || !appliesToRef)) {
      return res
        .status(400)
        .json({ error: "Target details required when appliesTo is not 'all'" });
    }

    // ✅ Check for duplicate title
    const existPromotion = await Promotion.findOne({ title });
    if (existPromotion) {
      return res.status(422).json({ error: "Promotion title already exists" });
    }
    // Check duplicate promo code
const existCode = await Promotion.findOne({ code: code.toUpperCase() });
if (existCode) {
  return res.status(422).json({ error: "Promo code already exists" });
}


    // ✅ Normalize date fields
    validFrom = new Date(validFrom);
    validTo = new Date(validTo);

    // ✅ Create new promotion
    const newPromotion = new Promotion({
      title,
      code,
      discountType,
      discountValue,
      validFrom,
      validTo,
      appliesTo,
      targetId,
      appliesToRef
    });

    const saved = await newPromotion.save();

    res.status(201).json({
      message: "Promotion created successfully",
      promotion: saved
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const GetAllPromotion = async (req, res) => {
  try {
    const { status, appliesTo } = req.query;

    let filter = {};

    // Apply filters only if provided
    if (status && status !== "") filter.status = status;
    if (appliesTo && appliesTo !== "") filter.appliesTo = appliesTo;

    const promotions = await Promotion.find(filter).populate("targetId", "title");

    if (!promotions || promotions.length === 0) {
      return res.status(404).json({ error: "No promotions found" });
    }

    res.status(200).json({
      message: "Promotions fetched successfully",
      promotion: promotions,
    });
  } catch (error) {
    console.error("Error fetching promotions:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const GetPromotionById = async (req ,res)=>{
    try {
        const {id} = req.params;

        const promotion = await Promotion.findById(id);

        if(!promotion){
            return res.status(404).json({error:"Promotion not found"});
        }

        res.status(200).json({message:"Promotion fetch successfully",
            promotion
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const UpdatePromotionDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body; // no destructuring

    if (!updateData || Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const update = await Promotion.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!update) {
      return res.status(404).json({ error: "Promotion not found" });
    }

    res.status(200).json({
      message: "Promotion updated successfully",
      promotion: update
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const DeletePromotionDetail = async (req ,res)=>{
    try {
        const {id} = req.params;
        const deletePro = await Promotion.findByIdAndDelete(id);

        if(!deletePro){
            return res.status(404).json({error:"Promotion not found"});
        }

        
        res.status(200).json({message:"Promotion updated succesfully",
            Promotion: deletePro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const ApplyPromotion = async (req, res) => {
  try {
    const { cartItem, promoCode } = req.body;

    if (!Array.isArray(cartItem) || cartItem.length === 0) {
  return res.status(400).json({ error: "Cart items are required" });
}


    if (!cartItem || !promoCode) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // find promo
    const promo = await Promotion.findOne({ code: promoCode });
    if (!promo) return res.status(404).json({ error: "Invalid Promo code" });

    // validate dates
    let now = new Date();
    if (now < promo.validFrom || now > promo.validTo) {
      return res.status(400).json({ error: "Promotion expired or not active" });
    }

    let discountAmount = 0;
    let applicable = false;

    // total price considering quantity
    let totalprice = cartItem.reduce((sum, item) => sum + item.price * item.quantity, 0);

    for (const item of cartItem) {
      let isApplicable = false;

      if (promo.appliesTo === "all") {
        isApplicable = true;
      } else if (promo.appliesTo === "category" && promo.targetId.toString() === item.categoryId.toString()) {
        isApplicable = true;
      } else if (
      promo.appliesTo === "product" &&
      promo.targetId.toString() === (item.productId._id || item.productId).toString()
    ) {
  isApplicable = true;
} else if (promo.appliesTo === "seller" && promo.targetId.toString() === item.sellerId.toString()) {
        isApplicable = true;
      }

      if (isApplicable) {
        applicable = true;

        if (promo.discountType === "percentage") {
          discountAmount += (item.price * item.quantity * promo.discountValue) / 100;
        } else if (promo.discountType === "fixed") {
          discountAmount = promo.discountValue; // apply once
          break;
        }
      }
    }

    if (!applicable) {
      return res.status(400).json({
  message: "Promotion not applicable",
  appliesTo: promo.appliesTo,
  targetId: promo.targetId,
  cartItem
});

    }

    let finalprice = Math.max(totalprice - discountAmount, 0);

    res.json({
      success: true,
      promoCode: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      totalprice,
      discountAmount,
      finalprice,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const ActivePromotion = async (req, res) => {
  try {
    const now = new Date();

    
    const promotions = await Promotion.find({
      validFrom: { $lte: now },   
      validTo: { $gte: now }      
    }).populate("targetId", "title");

    if (!promotions || promotions.length === 0) {
      return res.status(404).json({ message: "No active promotions found" });
    }

    res.json({
      success: true,
      count: promotions.length,
      promotions
    });
  } catch (error) {
    console.error("ActivePromotion error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
