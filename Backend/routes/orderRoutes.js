import express from "express";
import checkout from "../controllers/checkout.js"

const orderRouter = express.Router();

orderRouter.use(express.json())

orderRouter.post("/place",checkout)

export default orderRouter;