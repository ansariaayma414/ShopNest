import express from "express";
import checkout from "../controllers/checkout.js"
import { getOrder } from "../controllers/orderHistory.js";
import { orderDetails } from "../controllers/orderDetailsApi.js";
import { cancelOrder } from "../controllers/cancelOrder.js";

const orderRouter = express.Router();

orderRouter.use(express.json())

orderRouter.post("/place",checkout)
orderRouter.get("/get",getOrder)
orderRouter.get("/orderDetails/:orderId",orderDetails)
orderRouter.patch("/cancel/:orderId",cancelOrder)

export default orderRouter;