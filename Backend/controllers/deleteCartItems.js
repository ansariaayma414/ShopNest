import Cart from "../models/cart.js";

import mongoose from "mongoose";

export async function deleteItem(req, res) {
  try {
    const { productId } = req.params;
    const userId = req.session.user._id;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const existingItem = cart.items.find(
      (item) => String(item.productId) === productId,
    );

    if (!existingItem) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    cart.items = cart.items.filter(
      (item) => String(item.productId) !== productId,
    );

    await cart.save();

    return res.status(200).json({
      message: "Product removed successfully",
      items: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Cannot delete product from cart",
    });
  }
}

export async function decreaseQuantity(req, res, next) {
  const { productId } = req.params;
  const userId = req.session.user._id;

  try {
    const cart = await Cart.findOne({ userId });
    const item = cart?.items.find(
      (item) => String(item.productId) === productId,
    );

    if (!item) {
      return res.status(404).json({
        message: "Product is not in your cart",
      });
    }

    if (item.quantity > 1) {
      item.quantity -= 1;
      
    } else {
      cart.items = cart.items.filter(
        (item) => String(item.productId) !== productId,
      );
    }
    await cart.save();

    return res.status(200).json({ items: cart.items });
  } catch (error) {
    return next(error);
  }
}

export default deleteItem;
