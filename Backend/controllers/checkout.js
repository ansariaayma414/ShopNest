import Cart from "../models/cart.js";
import Products from "../models/product.js";
import Orders from "../models/orders.js";
import mongoose from "mongoose";
import Product from "../models/product.js";
import invalidateProductCache from "../utils/invalidateCache.js";

export async function checkout(req, res) {
  let session;

  try {
    const userId = req.session?.user?._id;

    const { shippingAddress, paymentMethod } = req.body;

    const { fullName, phoneNumber, address, city, state, pincode } =
      shippingAddress;

    if (!userId) {
      return res.status(401).json({
        message: "Please login to place an order",
      });
    }

    // Shipping validation remaining

    if (
      !shippingAddress ||
      typeof shippingAddress !== "object" ||
      Array.isArray(shippingAddress)
    ) {
      return res.status(400).json({
        message: "Please provide a valid shipping address",
      });
    }

    if (
      !fullName.trim() ||
      !phoneNumber.trim() ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !pincode.trim()
    ) {
      return res.status(400).json({
        message: "Fields cannot be empty",
      });
    }

    if (phoneNumber.length > 10 || phoneNumber < 0) {
      return res.status(400).json({
        message: "Please enter valid phoneNumber",
      });
    }

    const allowedMethods = ["COD", "Online", "Card"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    if (
      typeof shippingAddress.fullName !== "string" ||
      typeof shippingAddress.phoneNumber !== "string" ||
      typeof shippingAddress.address !== "string" ||
      typeof shippingAddress.city !== "string" ||
      typeof shippingAddress.state !== "string" ||
      typeof shippingAddress.pincode !== "string"
    ) {
      return res.status(400).json({
        message: "Please provide valid shipping details",
      });
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const cart = await Cart.findOne({ userId })
      .session(session)
      .populate("items.productId", "name price stock thumbnail isActive");

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    // If one of the condition fails none of the block will execute

    for (const item of cart.items) {
      const product = item.productId;

      if (!product) {
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (product.quantity > item.stock) {
        return res.status(409).json({
          message: "Insufficient product availability",
        });
      }

      if (product.isActive === false) {
        return res.status(409).json({
          message: "Product is no longer available",
          product: product.name,
        });
      }
    }

    const subtotal = cart.items.reduce((acc, item) => {
      return acc + item.productId.price * item.quantity;
    }, 0);

    const shippingCharges = 0;

    const totalAmount = subtotal + shippingCharges;
    // order snapshot

    const orderItems = cart.items.map((item) => {
      const product = item.productId;

      return {
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        thumbnail: product.thumbnail,
      };
    });

    // We are using session here because we want to tell that every operation belongs to the same transaction
    // We are creating here actual order in database
    const [order] = await Orders.create(
      [
        {
          userId,
          items: orderItems,
          subtotal,
          shippingCharges,
          totalAmount,
          shippingAddress,
          paymentMethod,
          paymentStatus: "Pending",
          orderStatus: "Confirmed",
        },
      ],
      { session },
    );

    // reduce the stock

    // Reduce product stock
    for (const item of orderItems) {
      const result = await Product.updateOne(
        {
          _id: item.productId,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { session },
      );

      if (result.matchedCount === 0) {
        await session.abortTransaction();

        return res.status(409).json({
          message: `Insufficient stock or product unavailable: ${item.name}`,
        });
      }
    }

    // ADDED FOR ROLLBACK TESTING
    // throw new Error("Testing transaction rollback");

    // Clear the cart outside the loop
    const cartResult = await Cart.updateOne(
      {
        _id: cart._id,
        userId,
      },
      {
        $set: { items: [] },
      },
      { session },
    );

    if (cartResult.matchedCount === 0) {
      await session.abortTransaction();
      
      return res.status(409).json({
        message: "Unable to clear cart",
      });
    }

    // Commit transaction
    await session.commitTransaction();

    // Invalidate Redis cache
    await invalidateProductCache();

    return res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
    });


  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Cart error : ", error);
    return res.status(500).json({
      message: "Internal server problem",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

export default checkout;
