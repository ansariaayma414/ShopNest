import Product from "../models/product.js";
import mongoose from "mongoose"

export async function getAllProducts(req, res) {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;
    console.log("Connection:", mongoose.connection.readyState);
    console.log("Product connection:", Product.db.readyState);
    const products = await Product.find()
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limitNumber);

    return res.status(200).json({
      products,
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return res.status(500).json({
      message: "Something went wrong, Please try again later",
    });
  }
}

export async function getProductsById(req, res) {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
    return res.status(200).json({
      product,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    res.status(500).json({
      message: "Something went wrong, Please try again later",
    });
  }
}

export async function filterProducts(req, res) {
  try {
    const { category } = req.query;

    const products = await Product.find({ category });

    if (!category) {
      return res.status(404).json({
        message: "Product not found",
      });
    }
    return res.status(200).json({
      products,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, Please try again later",
    });
  }
}
