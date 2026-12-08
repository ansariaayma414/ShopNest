import Product from "../models/product.js";
import mongoose from "mongoose";

export async function getProducts(req, res) {
  try {
    const { page = 1, limit = 10, category, search } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber <= 0 ||
      limitNumber <= 0 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message:
          "Page must be a positive integer and limit must be an integer between 1 and 100",
      });
    }
    const filter = {};
    if (category !== undefined && typeof category !== "string") {
      return res.status(400).json({
        message: "Category must be a string",
      });
    }

    if (category) {
      filter.category = category;
    }
    if (search !== undefined && typeof search !== "string") {
      return res.status(400).json({
        message: "Search product must be in string",
      });
    }

    if(search && search.trim().length > 100){
      res.status(400).json({
        message:"Length of the sentences must be 100"
      })
    }
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.name = {
        $regex: escapedSearch,
        $options: "i",
      };
    }
    const skip = (pageNumber - 1) * limitNumber;
    const products = await Product.find(filter)
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limitNumber);

    const totalProducts = await Product.countDocuments(filter);
    const totalBatches = Math.ceil(totalProducts / limitNumber);
    const hasNext = pageNumber < totalBatches;

    return res.status(200).json({
      products,
      pagination: {
        totalProducts,
        totalBatches,
        currentPage: pageNumber,
        hasNext,
      },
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
