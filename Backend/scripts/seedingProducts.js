import mongoose from "mongoose";
import Product from "../models/product.js";
import connectDB from "../db_connect.js";

export async function seedProducts() {
  try {
    await connectDB()

    const response = await fetch("https://dummyjson.com/products?limit=100");

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();

    const products = data.products.map((product) => ({
      name: product.title,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      thumbnail: product.thumbnail,
      images: product.images,
      brand: product.brand,
      rating: product.rating,
    }));

    await Product.insertMany(products)

    console.log("Products fetched successfully")
    console.log("Products length",products.length)
  } catch (error) {

    console.log("Failed to fetch products",error.message)
  }
  finally{
   await mongoose.disconnect()
  }
}

seedProducts()
