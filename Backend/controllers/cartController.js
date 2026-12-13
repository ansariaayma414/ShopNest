import mongoose from "mongoose";
import Cart from "../models/cart.js";
import Product from "../models/product.js";

export async function addToCart(req, res) {
  const { productId } = req.body ?? {};
  const userId = req.session.user._id;

  if (
    typeof productId !== "string" ||
    !mongoose.isObjectIdOrHexString(productId)
  ) {
    return res.status(400).json({
      message: "Please provide a valid product ID",
    });
  }

  try {
    const product = await Product.findOne({
     _id:productId,
     isActive:true
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => String(item.productId) === String(product._id)
    );

    const nextQuantity = (existingItem?.quantity ?? 0) + 1;

    if (nextQuantity > product.stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      cart.items.push({
        productId: product._id,
        quantity: nextQuantity,
      });
    }

    await cart.save();

    return res.status(200).json({
      message: "Product added to cart successfully",
      items: cart.items,
    });
  } catch (error) {
    console.error("Could not add product to cart:", error);

    return res.status(500).json({
      message: "Something went wrong while adding the product to the cart",
    });
  }
}