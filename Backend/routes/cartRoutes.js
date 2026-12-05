import express from "express"
import { addToCart } from "../controllers/cartController.js"
import { viewCart } from "../controllers/viewCart.js"
import validateUser from "../middleware/cartMiddleware.js"
import deleteItem, { decreaseQuantity } from "../controllers/deleteCartItems.js"
import { seedProducts } from "../scripts/seedingProducts.js"

const router = express.Router()

router.use(validateUser)

router.post("/add",addToCart)
router.get("/view",viewCart)
router.delete("/delete/:productId",deleteItem)
router.delete("/decrease/:productId",decreaseQuantity)
export default router;