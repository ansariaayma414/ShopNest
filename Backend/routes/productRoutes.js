import express from "express"
import { getAllProducts, getProductsById } from "../controllers/product.js"

const productsRouter = express.Router()

productsRouter.get("/",getAllProducts)
productsRouter.get("/:id", getProductsById)

export default productsRouter;