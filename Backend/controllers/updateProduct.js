import Product from "../models/product.js";
import mongoose from "mongoose";
import { invalidateProductCache } from "../utils/invalidateCache.js";

export async function updateProduct(req, res) {

  try {
    const { productId } = req.params;
    const { name, description, price, stock, category, thumbnail, images } =
      req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    let updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Please provide a valid name",
        });
      }
      updates.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          message: "Please provide a valid description",
        });
      }
      updates.description = description.trim();
    }

    if (price !== undefined) {
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Please enter price as non-negative number",
        });
      }
      updates.price = price;
    }
    if (stock !== undefined) {
      if (!Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
          message: "Please enter stock as non-negative Integer",
        });
      }
      updates.stock = stock;
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          message: "Please enter a valid category",
        });
      }
      updates.category = category.trim();
    }

    if (thumbnail !== undefined) {
      if (typeof thumbnail !== "string" || !thumbnail.trim()) {
        return res.status(400).json({
          message: "Please provide a valid thumbnail",
        });
      }
      updates.thumbnail = thumbnail.trim();
    }

    if (images !== undefined) {
      if (
        !Array.isArray(images) ||
        images.length === 0 ||
        !images.every((image) => typeof image === "string")
      ) {
        return res.status(400).json({
          message: "Please provide a valid image url",
        });
      }
      updates.images = images;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid field is provided for update",
      });
    }
    const product = await Product.findByIdAndUpdate(
      productId,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    await invalidateProductCache()

    return res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update API error : ", error);

    return res.status(500).json({
      message: "Internal server problem",
    });
  }
}
