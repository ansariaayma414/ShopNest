import Product from "../models/product.js"

export async function getAllProducts(req,res){

    try{

        const product = await Product.find()

        return res.status(200).json({
            products
        })
    }
    
    catch(error){
        res.status(500).json({
            message:"Something went wrong, Please try again later"
        })
    }
}

export async function getProductsById(req,res){

    try{

        const {id} = req.params

        const product = await Product.findById(id)
        if(!product){
            return res.status(404).json({
                message:"Product not found"
            })
        }
        return res.status(200).json({
            product
        })
    }
    catch(error){
        res.status(500).json({
            message:"Something went wrong, Please try again later"
        })
    }
}