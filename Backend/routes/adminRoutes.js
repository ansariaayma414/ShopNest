import express from "express"
import validateUser from "../middleware/userAuth.js"
import validateAdmin from "../middleware/adminAuth.js"
import { createProduct } from "../controllers/createProduct.js"
import { updateProduct } from "../controllers/updateProduct.js"

const adminRoute = express.Router()
adminRoute.post("/add",validateUser,validateAdmin,createProduct)
adminRoute.patch("/update/:productId",validateUser,validateAdmin,updateProduct)

export default adminRoute;