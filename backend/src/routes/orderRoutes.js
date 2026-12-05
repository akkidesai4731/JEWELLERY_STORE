import express from "express";

import {
  createOrder,
  verifyOnlinePayment,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create COD or Razorpay order
router.post("/", protect, createOrder);

// Verify Razorpay payment
// Keep this BEFORE router.get("/:id").
router.post("/verify-payment", protect, verifyOnlinePayment);

// Customer orders
router.get("/my-orders", protect, getMyOrders);

// Admin orders
router.get("/", protect, adminOnly, getAllOrders);

// Update order status — admin
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

// Get one order
router.get("/:id", protect, getOrderById);

export default router;
