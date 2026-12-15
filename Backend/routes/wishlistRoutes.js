import express from "express"
import { addToWishlist } from "../controllers/addToWishList.js"
import validateUser from "../middleware/userAuth.js"
import { getWishlist } from "../controllers/getWishlist.js"
import { deleteWishlist } from "../controllers/deleteWishlist.js"


const wishlistRouter = express.Router()
wishlistRouter.use(validateUser)

wishlistRouter.post("/add",addToWishlist)
wishlistRouter.get("/get",getWishlist)
wishlistRouter.delete("/delete/:productId",deleteWishlist)

export default wishlistRouter;