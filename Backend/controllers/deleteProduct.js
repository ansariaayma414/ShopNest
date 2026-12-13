import Product from "../models/product.js"
import mongoose from "mongoose"
import { invalidateProductCache } from "../utils/invalidateCache.js";

export async function deleteProduct(req,res){

    try{
    const {productId} = req.params

    if(!mongoose.isObjectIdOrHexString(productId)){
        return res.status(400).json({
            message:"Please enter a valid productID"
        })
    }

    const product = await Product.findById(productId)
        if(!product){
        return res.status(404).json({
            message:"Product not found"
        })
    }
    if(product.isActive === false){
        return res.status(409).json({
            message:"Product is already inactive"
        })
    }

    product.isActive = false
    await product.save()
    
    await invalidateProductCache()

    return res.status(200).json({
        message:"Product deleted successfully",
        product
    })
    }

    catch(error){
        console.log("Delete product error : ", error)
        return res.status(500).json({
            message:"Internal server problem"
        })
    }
}