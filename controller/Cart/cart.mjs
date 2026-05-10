import mongoose from "mongoose";
import Cart from "../../model/Cart/cart.mjs";
import product from "../../model/Products/product.mjs";


export const AddToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let { productId, sellerId, categoryId, quantity, price, tax } = req.body;

    // Convert to numbers safely
    quantity = Number(quantity) || 1;
    price = Number(price) || 0;
    tax = Number(tax) || 0;

    if (!userId || !productId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    let findCart = await Cart.findOne({ userId });

    if (findCart) {
      // check if product already in cart
      const itemIndex = findCart.items.findIndex(
        (item) => item.productId.toString() === productId
      );

      if (itemIndex > -1) {
        // update quantity
        findCart.items[itemIndex].quantity += quantity;
      } else {
        // push new product
        findCart.items.push({
          productId,
          sellerId,
          categoryId,
          quantity,
          price,
        });
      }

      // recalc subtotal safely
      findCart.subTotal = findCart.items.reduce((sum, item) => {
        const itemPrice = Number(item.price) || 0;
        const itemQuantity = Number(item.quantity) || 0;
        return sum + itemPrice * itemQuantity;
      }, 0);

      await findCart.save();
      return res.status(200).json({ cart: findCart, message: "Cart Updated Successfully!" });

    } else {
      // create new cart
      const subTotal = quantity * price;
      const NewCart = new Cart({
        userId,
        items: [{ productId, sellerId, categoryId, quantity, price }],
        subTotal,
        finalPrice: subTotal, // default, before promo
      });

      await NewCart.save();
      return res.status(201).json({
        cart: NewCart,
        message: "Product added in cart",
      });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};



export const GetCart = async (req, res) => {
  try {
    const id = req.user.id;  // userId

    const findCart = await Cart.findOne({ userId: id })
      .populate("items.productId");  

    if (!findCart) {
      return res.status(404).json({ error: "No Cart item found" });
    }

    res.status(200).json({
      message: "Cart fetched successfully",
      findCart
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const UpdateCartItem = async (req, res) => {
  try {
    const { cartId, productId } = req.params;
    const { newQuantity } = req.body;

    const findCart = await Cart.findById(cartId);
    if (!findCart) return res.status(404).json({ error: "Cart not found" });

    const updateItem = findCart.items.find(i => i.productId.toString() === productId);
    if (!updateItem) return res.status(404).json({ error: "Product not found in cart" });

    updateItem.quantity = newQuantity;

    // Recalculate subtotal
    findCart.subTotal = findCart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Save updated cart
    await findCart.save();

    // Send updated cart in response
    res.status(200).json({ message: "Cart item updated successfully", cart: findCart });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const DeleteCartItem = async (req, res) => {
  try {
    const { cartId, productId } = req.params;

    const cart = await Cart.findById(cartId);
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    // Find item index
    const itemIndex = cart.items.findIndex(
      i => i.productId.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Remove item
    cart.items.splice(itemIndex, 1);

    // ✅ Recalculate subtotal safely
    cart.subTotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // ✅ If cart empty → reset promo
    if (cart.items.length === 0) {
      cart.promoCode = null;
      cart.discountAmount = 0;
      cart.finalPrice = 0;
    }

    await cart.save();

    res.status(200).json({
      message: "Cart item deleted successfully",
      cart
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const ClearCart = async (req,res)=>{
    try {
        const {id} = req.params;
        
        const findCart = await Cart.findById(id);
        if(!findCart){
            return res.status(404).json({error:"Cart item not found"});
        }

        findCart.items = [];
        await findCart.save();
        res.status(200).json({message:"Cart deleted successfully"});
    } catch (error) {
        console.error(error);
        res.status(500).json({error:"Internal server error"});
    }
}

export const applyPromoToCart = async (req, res) => {
  try {
    const { cartId, promoCode, discountAmount, finalPrice } = req.body;

    const cart = await Cart.findById(cartId);

    if (!cart) return res.status(404).json({ message: "Cart not found" });

    // Check if cart is empty
    if (!cart.items || cart.items.length === 0) {
      cart.promoCode = null;
      cart.discountAmount = 0;
      cart.finalPrice = cart.subTotal; // reset to subtotal
      await cart.save();
      return res.status(400).json({ message: "Cannot apply promo to empty cart" });
    }

    // Apply promo
    cart.promoCode = promoCode;
    cart.discountAmount = discountAmount;
    cart.finalPrice = finalPrice;
    cart.updatedAt = new Date();

    await cart.save();

    res.status(200).json({ message: "Promo applied", cart });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
