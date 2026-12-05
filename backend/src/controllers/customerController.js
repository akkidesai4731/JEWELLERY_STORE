import mongoose from "mongoose";
import User from "../models/User.js";
import Order from "../models/Order.js";

// ==========================================
// ADMIN: GET ALL CUSTOMERS
// ==========================================

export const getAllCustomers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100,
    );

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const filter = {
      role: "customer",
    };

    // Search by name, email or phone
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
      ];
    }

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const customerIds = customers.map((customer) => customer._id);

    let orderStats = [];

    // Fetch order statistics only when customers exist
    if (customerIds.length > 0) {
      orderStats = await Order.aggregate([
        {
          $match: {
            customer: { $in: customerIds },
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: "$customer",
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: "$totalAmount" },
          },
        },
      ]);
    }

    const statsMap = new Map(
      orderStats.map((item) => [item._id.toString(), item]),
    );

    const result = customers.map((customer) => {
      const stats = statsMap.get(customer._id.toString());

      return {
        ...customer,
        totalOrders: stats?.totalOrders || 0,
        totalSpent: stats?.totalSpent || 0,
      };
    });

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      customers: result,
    });
  } catch (error) {
    console.error("GET ALL CUSTOMERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customers.",
    });
  }
};

// ==========================================
// ADMIN: GET ONE CUSTOMER
// ==========================================

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await User.findOne({
      _id: id,
      role: "customer",
    })
      .select("-password")
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({
      customer: customer._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    // Exclude cancelled orders from order statistics
    const validOrders = orders.filter(
      (order) => order.orderStatus !== "CANCELLED",
    );

    const totalOrders = validOrders.length;

    const totalSpent = validOrders.reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0,
    );

    return res.status(200).json({
      success: true,
      customer,
      totalOrders,
      totalSpent,
      orders,
    });
  } catch (error) {
    console.error("GET CUSTOMER BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customer details.",
    });
  }
};

// ==========================================
// ADMIN: GET CUSTOMER SUMMARY
// ==========================================

export const getCustomerSummary = async (req, res) => {
  try {
    const [totalCustomers, activeCustomers] = await Promise.all([
      User.countDocuments({
        role: "customer",
      }),

      User.countDocuments({
        role: "customer",
        isActive: true,
      }),
    ]);

    const inactiveCustomers = totalCustomers - activeCustomers;

    return res.status(200).json({
      success: true,
      totalCustomers,
      activeCustomers,
      inactiveCustomers,
    });
  } catch (error) {
    console.error("GET CUSTOMER SUMMARY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch customer summary.",
    });
  }
};
