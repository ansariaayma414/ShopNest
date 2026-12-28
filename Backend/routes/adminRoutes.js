import express from "express"
import validateUser from "../middleware/userAuth.js"
import validateAdmin from "../middleware/adminAuth.js"
import { createProduct } from "../controllers/createProduct.js"
import { updateProduct } from "../controllers/updateProduct.js"
import { deleteProduct } from "../controllers/deleteProduct.js"
import { getDashboard } from "../controllers/adminHandler.js"
import { getAllOrders, getOrderDetails, updateOrderStatus } from "../controllers/adminControllers.js"

const adminRoute = express.Router()
adminRoute.get("/dashboard",validateUser,validateAdmin,getDashboard)
adminRoute.post("/add",validateUser,validateAdmin,createProduct)
adminRoute.patch("/update/:productId",validateUser,validateAdmin,updateProduct)
adminRoute.patch("/delete/:productId",validateUser,validateAdmin,deleteProduct)
adminRoute.get("/orders",validateUser,validateAdmin,getAllOrders)
adminRoute.get("/:orderId",validateUser,validateAdmin,getOrderDetails)
adminRoute.post("/:orderId",validateUser,validateAdmin,updateOrderStatus)

export default adminRoute;