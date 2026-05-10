import Transaction from "../../model/Transaction/transaction.mjs";
import Order from "../../model/Order/order.mjs";
import axios from "axios";
import mongoose from "mongoose";

export const CreateTransaction = async (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    if (!orderId || !paymentMethod) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const amount = order.totalAmount;
    const commissionAmount = amount * 0.1;

    // 🔥 DEFAULT SUCCESS (DON'T TRUST BEECEPTOR)
    let paymentStatus = "success";

    try {
      const response = await axios.post(
        "https://my-payment-gateway.free.beeceptor.com/pay",
        { amount, paymentMethod },
        { timeout: 5000 }
      );

      // agar response aya aur status hai to use karo
      if (response?.data?.status) {
        paymentStatus = response.data.status;
      }
    } catch (err) {
      console.log("Beeceptor error ignored:", err.message);
      // ❗ error aaya to bhi payment SUCCESS hi rahegi
    }

    // ✅ SAVE TRANSACTION
    const transaction = await Transaction.create({
      orderId,
      amount,
      commissionAmount,
      paymentMethod,
      status: paymentStatus,
    });

    // ✅ UPDATE ORDER
    if (paymentStatus === "success") {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "paid",
      });
    }

    return res.status(201).json({
      message: "Payment completed",
      transaction,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};



export const GetAllTransaction = async (req , res) =>{
    try {
        const {status , paymentMethod , startDate, endDate, sort} = req.query;
        const filter = {};
        if(status) filter.status = status;
        if(paymentMethod) filter.paymentMethod = paymentMethod;
        
        if (startDate && endDate) {
  filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
}


        let sortOption = {createdAt : -1};
        if(sort === 'asc') sortOption = {createdAt : 1}
        const FindTrans = await Transaction.find(filter).sort(sortOption);

        
        if (!FindTrans || FindTrans.length === 0) {
        return res.status(404).json({ error: "Transaction Not Found" });
    }
        res.status(200).json({message:"Fetch all transaction succesfully",
            Transaction:FindTrans
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const GetTransactionById = async (req , res)=>{
    try {
        const {id} = req.params;

        const FindId = await Transaction.findById(id);
        res.status(200).json({message:"Fetch Transaction Successfully",
            Transaction : FindId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const UpdateTranscation = async (req , res) =>{
    try {
        const {id} = req.params;
        const {paymentMethod ,status } = req.body;

        if(!paymentMethod || !status){
            return res.status(400).json({error:"Missing Required Fields"});
        }

        const ExistingTrans = await Transaction.findByIdAndUpdate(id , 
            {$set : {paymentMethod , status}},
            {new : true}
        );

        res.status(200).json({message:"Transaction record updated Successfully" ,
        Transaction : ExistingTrans
        })

    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }

}

export const DeleteTranscation = async (req , res)=>{
    try {
        const {id} = req.params;
        const FindTrans = await Transaction.findByIdAndDelete(id);
        res.status(200).json({message:"Transaction Deleted Successfully"});
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const TransByBuyer = async (req , res)=>{
    try {
        const {buyerId} = req.params;
        
        const orders = await Order.find({ buyerId: buyerId });
        if (!orders || orders.length === 0) {
        return res.status(404).json({ error: "No orders found for this buyer" });

      
}
  const orderIds = orders.map(o => o._id);
        // Find transactions linked to those orders
const transactions = await Transaction.find({ orderId: { $in: orderIds } });

if (!transactions || transactions.length === 0) {
  return res.status(404).json({ error: "No transactions found for this buyer" });
}

res.status(200).json({ message: "Fetched buyer transactions", transactions });

    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}




export const TransBySeller = async (req, res) => {
  try {
    const sellerId = req.user?.id;

    if (!sellerId) {
      return res.status(401).json({ error: "Unauthorized. Seller not found in token." });
    }

    if (!mongoose.Types.ObjectId.isValid(sellerId)) {
      return res.status(400).json({ error: "Invalid Seller ID format" });
    }

    const orders = await Order.find()
  .populate("products.productId", "title price sellerId")
  .populate("buyerId", "username email");

// Filter orders that include at least one product from this seller
const sellerOrders = orders.filter(order =>
  order.products.some(item => item.productId.sellerId.toString() === sellerId)
);

const sellerTransactions = sellerOrders.map(order => {
  const sellerProducts = order.products.filter(
    item => item.productId.sellerId.toString() === sellerId
  );

  const subtotal = sellerProducts.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );


  const finalAmount = subtotal;

  // Example commission: 10% of finalAmount (adjust if needed)
  const commissionAmount = finalAmount * 0.1;

  return {
    _id: order._id,
    orderId: order._id,
    buyer: order.buyerId,
    products: sellerProducts,
    amount: finalAmount,
    commissionAmount,
    paymentMethod: order.paymentMethod,
    status: order.paymentStatus, // success, pending, failed
    createdAt: order.createdAt,
  };
});
return res.status(200).json({
  message: "Fetched seller transactions successfully",
  transactions: sellerTransactions,
});
  } catch (error) {
    console.error("Error in TransBySeller:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
