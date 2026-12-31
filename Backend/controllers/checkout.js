import Cart from "../models/cart.js";
import Orders from "../models/orders.js";
import mongoose from "mongoose";
import Product from "../models/product.js";
import invalidateProductCache from "../utils/invalidateCache.js";

export async function checkout(req, res) {
  let session;

  try {
    const userId = req.session?.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: "Please login to place an order",
      });
    }

    const { shippingAddress, paymentMethod } = req.body ?? {};

    if (
      !shippingAddress ||
      typeof shippingAddress !== "object" ||
      Array.isArray(shippingAddress)
    ) {
      return res.status(400).json({
        message: "Please provide a valid shipping address",
      });
    }

    const { fullName, phoneNumber, address, city, state, pincode } =
      shippingAddress;

    if (
      typeof fullName !== "string" ||
      typeof phoneNumber !== "string" ||
      typeof address !== "string" ||
      typeof city !== "string" ||
      typeof state !== "string" ||
      typeof pincode !== "string"
    ) {
      return res.status(400).json({
        message: "Please provide valid shipping details",
      });
    }

    const cleanShippingAddress = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
    };

    if (
      !cleanShippingAddress.fullName ||
      !cleanShippingAddress.phoneNumber ||
      !cleanShippingAddress.address ||
      !cleanShippingAddress.city ||
      !cleanShippingAddress.state ||
      !cleanShippingAddress.pincode
    ) {
      return res.status(400).json({
        message: "Fields cannot be empty",
      });
    }

    if (!/^\d{10}$/.test(cleanShippingAddress.phoneNumber)) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit phone number",
      });
    }

    if (!/^\d{6}$/.test(cleanShippingAddress.pincode)) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit pincode",
      });
    }

    const allowedMethods = ["COD", "Online", "Card"];

    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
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

    for (const item of cart.items) {
      const product = item.productId;

      if (!product) {
        await session.abortTransaction();
        return res.status(404).json({
          message: "Product not found",
        });
      }

      if (product.isActive === false) {
        await session.abortTransaction();
        return res.status(409).json({
          message: "Product is no longer available",
          product: product.name,
        });
      }

      if (item.quantity > product.stock) {
        await session.abortTransaction();
        return res.status(409).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }
    }

    const subtotal = cart.items.reduce((acc, item) => {
      return acc + item.productId.price * item.quantity;
    }, 0);

    const shippingCharges = 0;
    const totalAmount = subtotal + shippingCharges;

    // Order snapshot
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

    const [order] = await Orders.create(
      [
        {
          userId,
          items: orderItems,
          subtotal,
          shippingCharges,
          totalAmount,
          shippingAddress: cleanShippingAddress,
          paymentMethod,
          paymentStatus: "Pending",
          orderStatus: "Confirmed",
        },
      ],
      { session }
    );

    // Atomically reduce product stock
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
        { session }
      );

      if (result.matchedCount === 0) {
        await session.abortTransaction();
        return res.status(409).json({
          message: `Insufficient stock or product unavailable: ${item.name}`,
        });
      }
    }

    // Clear the user's cart
    const cartResult = await Cart.updateOne(
      {
        _id: cart._id,
        userId,
      },
      {
        $set: { items: [] },
      },
      { session }
    );

    if (cartResult.matchedCount === 0) {
      await session.abortTransaction();
      return res.status(409).json({
        message: "Unable to clear cart",
      });
    }

    await session.commitTransaction();

    // Invalidate Redis cache after successful commit
    await invalidateProductCache();

    return res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Checkout error:", error);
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
