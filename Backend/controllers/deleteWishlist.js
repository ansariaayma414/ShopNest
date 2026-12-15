import WishList from "../models/wishList.js";
import mongoose from "mongoose"
export async function deleteWishlist(req,res){
    try{
    const userId = req.session?.user?._id;
    const {productId} = req.params;

    if(!mongoose.isObjectIdOrHexString(productId)){
        return res.status(200).json({
            message:"Invalid productID"
        })
    }
    const deleteItem = await WishList.updateOne({userId,"items.productId":productId},
        {
            $pull:{
                items:{productId}
            }
        }
    )

    if(deleteItem.matchedCount===0){
        return res.status(404).json({
            message:"Product not found in wishlist"
        })
    }

    return res.status(200).json({
        message:"Product successfully removed from the wishlist",
        productId
    })
    }
    catch(error){

        return res.status(500).json({
            message:"Internal server problem, Please try again later"
        })
    }
}