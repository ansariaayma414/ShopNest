import Product from "../models/product.js";
import Users from "../models/users.js";
import { invalidateProductCache } from "../utils/invalidateCache.js";

export async function createProduct(req, res) {
  try {
    const { name, description, price, stock, category, thumbnail, images } = req.body;

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !Number.isFinite(price) ||
      !Number.isInteger(stock) ||
      typeof category !== "string" ||
      typeof thumbnail !== "string"
    ) {
      return res.status(400).json({
        message: "Please enter valid datatype for each field",
      });
    }
    if (
      !name.trim() ||
      !description.trim() ||
      !category.trim() ||
      !thumbnail.trim()) {
    return res.status(400).json({
        message: "Fields cannot be empty",
      });
    }

    if(!Array.isArray(images) ||
    !images.every((image) => typeof image === "string"||
    images.length === 0 )||
    images.some(image=> !image.trim())){
        return res.status(400).json({
            message:"Please enter a valid images"
        })
    }

    if (price < 0 || stock < 0) {
      return res.status(400).json({
        message: "Price or stock cannot be negative",
      });
    }
    const product = await Product.create({
      name,
      description,
      price,
      stock,
      category,
      thumbnail,
      images,
    });

    await invalidateProductCache()
    
    return res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      message: "Internal server problem",
    });
  }
}
