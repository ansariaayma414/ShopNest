import mongoose from "mongoose"

const wishlistSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Users",
        required:true,
        unique:true 
    },

    items:[
        {
        _id:false,

        productId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Products",
            required:true
        }
    }
    ]
},
    {timestamps:true
})

const WishList = mongoose.model("Wishlist",wishlistSchema)

export default WishList;