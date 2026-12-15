// import Product from "../models/product.js";
import WishList from "../models/wishList.js";

export async function getWishlist(req,res){

    try{
    const userId = req.session?.user?._id

    const wishlist = await WishList.findOne({userId})
    .populate("items.productId",
        "name price thumbnail stock isActive")

    if(!wishlist){
        return res.status(200).json({
            items:[]
        })
        
    }
    return res.status(200).json({
        items:wishlist.items
    })
}
   catch(error){
    return res.status(500).json({
        message:"Internal server problem"
    })
}
}