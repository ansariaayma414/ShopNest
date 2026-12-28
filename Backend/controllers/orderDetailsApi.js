import mongoose from "mongoose";
import Orders from "../models/orders.js";
export async function orderDetails(req, res) {

    try{
  const userId = req.session?.user?._id;

  const { orderId } = req.params;

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    return res.status(400).json({
      message: "Invalid product Id",
    });
  }

  if (!userId) {
    return res.status(401).json({
      message: "Unauthorized user",
    });
  }

  const order = await Orders.findOne({ userId, _id: orderId });

  if (!order) {
    return res.status(400).json({
      message: "Product not found",
    });
  }

  return res.status(200).json({
    message: "Product successfully retrieved",
    orderId: order._id,
    items: order.items,
    shippingAddress: order.shippingAddress,
    shippingCharges: order.shippingCharges,
    subtotal: order.subtotal,
    totalAmount: order.totalAmount,
    orderStatus: order.orderStatus,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
  });

}

    catch(error){
        console.error("OrderApi error occured : ", error)

        return res.status(500).json({
            message:"Internal server problem"
        })
    }
}
