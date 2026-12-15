import mongoose from "mongoose";
import Product from "../models/product.js";
import WishList from "../models/wishList.js";

export async function addToWishlist(req, res){
  try {
    const { productId } = req.body;
    const userId = req.session?.user?._id;
    if (!userId) {
      return res.status(401).json({
        message: "User not found",
      });
    }
    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product Id",
      });
    }
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const result = await WishList.updateOne(
      { userId },
      {
        $addToSet: {
          items: { productId: product._id },
        },
      },
      {
        upsert: true,
      },
    );
    console.log(result)

    return res.status(200).json({
      message: "Product added to Wishlist",
      result
    });
  } catch (error) {
    console.error("Error occured in wishlist : ", error);
    return res.status(500).json({
      message: "Internal server problem",
    });
  }
}

