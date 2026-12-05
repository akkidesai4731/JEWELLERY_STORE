import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// GET CUSTOMER WISHLIST
export async function getWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOne({
      user: req.user._id,
    }).populate({
      path: "products",
      match: { isActive: true },
    });

    res.status(200).json({
      success: true,
      wishlist: wishlist?.products || [],
    });
  } catch (error) {
    next(error);
  }
}

// ADD PRODUCT TO WISHLIST
export async function addToWishlist(req, res, next) {
  try {
    const { productId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $addToSet: { products: product._id },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    ).populate({
      path: "products",
      match: { isActive: true },
    });

    res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      wishlist: wishlist.products,
    });
  } catch (error) {
    next(error);
  }
}

// REMOVE PRODUCT FROM WISHLIST
export async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      {
        $pull: { products: productId },
      },
      {
        new: true,
      },
    ).populate({
      path: "products",
      match: { isActive: true },
    });

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      wishlist: wishlist?.products || [],
    });
  } catch (error) {
    next(error);
  }
}
