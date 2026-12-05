import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalCustomers,
      totalOrders,
      lowStockProducts,
      salesResult,
      recentOrders,
      topProducts,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),

      Category.countDocuments({ isActive: true }),

      User.countDocuments({ role: "customer" }),

      Order.countDocuments(),

      Product.find({
        isActive: true,
        stock: { $lte: 5 },
      })
        .select("name price stock thumbnail images")
        .sort({ stock: 1 })
        .limit(10),

      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: "CANCELLED" },
            paymentStatus: { $ne: "FAILED" },
          },
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$totalAmount" },
          },
        },
      ]),

      Order.find()
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),

      Order.aggregate([
        { $unwind: "$items" },
        {
          $match: {
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            image: { $first: "$items.image" },
            totalSold: { $sum: "$items.quantity" },
            totalRevenue: { $sum: "$items.subtotal" },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const totalSales = salesResult[0]?.totalSales || 0;

    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth() - 5,
              1,
            ),
          },
          orderStatus: { $ne: "CANCELLED" },
          paymentStatus: { $ne: "FAILED" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      success: true,

      statistics: {
        totalProducts,
        totalCategories,
        totalCustomers,
        totalOrders,
        totalSales,
        lowStockCount: lowStockProducts.length,
      },

      recentOrders,
      topProducts,
      lowStockProducts,
      monthlySales,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};
