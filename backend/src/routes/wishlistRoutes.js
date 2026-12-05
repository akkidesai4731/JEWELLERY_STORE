import express from "express";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../controllers/wishlistController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All wishlist routes require customer authentication
router.get("/", protect, getWishlist);

router.post("/", protect, addToWishlist);

router.delete("/:productId", protect, removeFromWishlist);

export default router;
