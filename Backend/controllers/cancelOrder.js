import mongoose from "mongoose";
import Orders from "../models/orders.js";
import invalidateProductCache from "../utils/invalidateCache.js";
import Product from "../models/product.js";
export async function cancelOrder(req, res) {
  let session;
  console.log("Session ID:", req.sessionID);
  console.log("Session user:", req.session?.user);
  console.log("User ID:", req.session?.user?._id);

  try {
    const userId = req.session?.user?._id;
    const { orderId } = req.params;

    if (!userId) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        message: "Invalid product Id",
      });
    }

    console.log("UserId : ", userId);
    console.log("OrderId : ", orderId);

    session = await mongoose.startSession();

    session.startTransaction();

    const order = await Orders.findOne({ userId, _id: orderId }).session(
      session,
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const result = await Orders.updateOne(
      {
        userId,
        _id: orderId,
        orderStatus: { $in: ["Pending", "Confirmed"] },
      },
      {
        $set: { orderStatus: "Cancelled" },
      },
      { session },
    );

    if (result.matchedCount === 0) {
      await session.abortTransaction();
      return res.status(409).json({
        message: "Order is no longer available to cancelled",
      });
    }

    for (const item of order.items) {
      const restock = await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity } },
        { session },
      );

      if (restock.matchedCount === 0) {
        await session.abortTransaction();

        return res.status(409).json({
          message: `Failed to restock ${item.name}`,
        });
      }
    }

    await session.commitTransaction();
    await invalidateProductCache();

    return res.status(200).json({
      message: "Order cancelled successfully",
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("Cancel order error: ", error);

    return res.status(500).json({
      message: "Internal server problem",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
