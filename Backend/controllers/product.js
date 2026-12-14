import Product from "../models/product.js";
import mongoose from "mongoose";
import redisClient from "../config/redis.js";

export async function getProducts(req, res) {

  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      sort,
      maxPrice,
      minPrice,
    } = req.query;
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

    const filter = {
      isActive:true
    };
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

    if (search && search.trim().length > 100) {
      return res.status(400).json({
        message: "Length of the sentences must be 100",
      });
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

    const allowedSorts = ["price_asc", "price_desc", "rating", "name_asc"];

    if (sort !== undefined && !allowedSorts.includes(sort)) {
      return res.status(400).json({
        message: "Invalid sorting options",
      });
    }
    let sortOptions = { _id: 1 };

    if (sort === "price_asc") {
      sortOptions = { price: 1, _id: 1 };
    } else if (sort === "price_desc") {
      sortOptions = { price: -1, _id: 1 };
    } else if (sort === "rating") {
      sortOptions = { rating: -1, _id: 1 };
    } else if (sort === "name_asc") {
      sortOptions = { name: 1, _id: 1 };
    }

    const priceFilter = {};

    if (maxPrice !== undefined) {
      if (typeof maxPrice !== "string" || !maxPrice.trim()) {
        return res.status(400).json({
          message: "Price must be string type",
        });
      }
      const maximumPrice = Number(maxPrice);
      if (!Number.isFinite(maximumPrice) || maximumPrice < 0) {
        return res.status(400).json({
          message:
            "The value you've entered is invalid, Please enter a valid number",
        });
      }
      priceFilter.$lte = maximumPrice;
    }

    if (minPrice !== undefined) {
      if (typeof minPrice !== "string" || !minPrice.trim()) {
        return res.status(400).json({
          message: "Price must be string type",
        });
      }
      const minimumPrice = Number(minPrice);
      if (!Number.isFinite(minimumPrice) || minimumPrice < 0) {
        return res.status(400).json({
          message:
            "The value you've entered is invalid, Please enter a valid number",
        });
      }
      priceFilter.$gte = minimumPrice; // 500 max 1000
    }

    if (
      priceFilter.$gte !== undefined &&
      priceFilter.$lte !== undefined &&
      priceFilter.$gte > priceFilter.$lte
    ) {
      return res.status(400).json({
        message: "Invalid maximum price",
      });
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }

    const cacheKey = `products:${JSON.stringify({
      filter,
      sortOptions,
      search,
      minPrice,
      maxPrice,
      limitNumber,
      pageNumber,
    })}`;

    // Get cachedData
    console.log("Before redis get")
    let cachedData = null

    try{

      if(redisClient.isReady){
        cachedData = await redisClient.get(cacheKey);
      }
    }
    catch(error){
      console.error("Cannot read failed : ", error.message)
    }


    if (cachedData !== null) {
      console.log("Cache hit, data fetched successfully from the redis")
      return res.status(200).json(JSON.parse(cachedData));
    }

    console.log("Cache MISS - Fetching data from MongoDB");
    const skip = (pageNumber - 1) * limitNumber;
    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNumber);

    const totalProducts = await Product.countDocuments(filter);
    const totalBatches = Math.ceil(totalProducts / limitNumber);
    const hasNext = pageNumber < totalBatches;
      const responseData = {
      products,
      pagination: {
        totalProducts,
        totalBatches,
        currentPage: pageNumber,
        hasNext,
      },
    };
    // graceful degradation of redis
    try{
      if(redisClient.isReady){
      await redisClient.set(cacheKey,JSON.stringify(responseData),{EX:180})
    }}
    catch(error){

      console.error("Error occure while setting data into redis : " , error.message)
    }


  return res.status(200).json({
      responseData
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

    const product = await Product.findOne(
      {
        _id:id,
        isActive:true
      }
    );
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