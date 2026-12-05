import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
    unique: true,
  },
  items: [
    {
      _id: false,

      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Products",
        required:true
      },
      quantity:{
        type:Number,
        required:true,
        min:1,
        default:1,

        validate:{
            validator:Number.isInteger,
            message:"Quantity must be a whole number"
        }

      }
    },
  ],
});

const Cart = mongoose.model("Cart",cartSchema)
console.log("Model created")


export default Cart;
