import Router from "express"
import { getAllProducts } from "../controllers/product.js"

const router = express.Router()

router.get("/products",getAllProducts)