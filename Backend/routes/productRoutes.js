import express from "express"
import { getProducts, getProductsById } from "../controllers/product.js"


const productsRouter = express.Router()

productsRouter.get("/",getProducts)
productsRouter.get("/:id", getProductsById)



export default productsRouter;