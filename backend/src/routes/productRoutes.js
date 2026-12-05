import { Router } from "express";

import {
  getProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

// Public: list active products
router.get("/", getProducts);

// Admin: get one product by MongoDB ID for editing
router.get("/admin/:id", protect, adminOnly, getProductById);

// Public: get one active product by slug
router.get("/:slug", getProductBySlug);

// Admin: create product
router.post("/", protect, adminOnly, createProduct);

// Admin: update product
router.patch("/:id", protect, adminOnly, updateProduct);

// Admin: soft-delete product
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
