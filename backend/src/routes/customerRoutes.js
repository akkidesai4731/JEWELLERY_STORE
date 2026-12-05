import express from "express";

import {
  getAllCustomers,
  getCustomerById,
  getCustomerSummary,
} from "../controllers/customerController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all customer routes (Admin only)
router.use(protect, adminOnly);

// Get customer summary
router.get("/summary", getCustomerSummary);

// Get all customers (with pagination and search)
router.get("/", getAllCustomers);

// Get individual customer details
router.get("/:id", getCustomerById);

export default router;
