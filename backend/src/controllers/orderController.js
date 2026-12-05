import crypto from "node:crypto";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import razorpay from "../config/razorpay.js";

// ==========================================
// HELPERS
// ==========================================

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id) &&
  String(new mongoose.Types.ObjectId(id)) === String(id);

const getShippingAddress = (address = {}) => ({
  fullName: String(address.fullName || address.name || "").trim(),
  phone: String(address.phone || "").trim(),
  address: String(address.address || "").trim(),
  city: String(address.city || "").trim(),
  state: String(address.state || "").trim(),
  pincode: String(address.pincode || "").trim(),
  country: String(address.country || "India").trim(),
});

const validateShippingAddress = (address) => {
  const requiredFields = [
    "fullName",
    "phone",
    "address",
    "city",
    "state",
    "pincode",
  ];

  return requiredFields.every((field) => Boolean(address[field]));
};

const getProductImage = (product) =>
  product.thumbnail ||
  (Array.isArray(product.images) ? product.images[0] : "") ||
  "";

const getRequestItems = (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const combinedItems = new Map();

  for (const item of items) {
    const productId = String(
      item.productId || item.product || item._id || item.id || "",
    );

    const quantity = Number(item.quantity || item.qty || 1);

    if (!isValidObjectId(productId)) {
      throw new Error("Your cart contains an invalid product.");
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new Error("Invalid product quantity.");
    }

    combinedItems.set(
      productId,
      (combinedItems.get(productId) || 0) + quantity,
    );
  }

  return [...combinedItems.entries()].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
};

const buildOrderItems = (requestedItems, products) => {
  const productMap = new Map(
    products.map((product) => [String(product._id), product]),
  );

  return requestedItems.map(({ productId, quantity }) => {
    const product = productMap.get(productId);

    if (!product || product.isActive === false) {
      throw new Error("One or more products are unavailable.");
    }

    if (Number(product.stock) < quantity) {
      throw new Error(`${product.name} does not have enough stock.`);
    }

    const price = Number(product.price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`Invalid price for ${product.name}.`);
    }

    return {
      product: product._id,
      name: product.name,
      image: getProductImage(product),
      price,
      quantity,
      subtotal: Number((price * quantity).toFixed(2)),
    };
  });
};

const populateOrder = (query) =>
  query
    .populate("customer", "name email")
    .populate("items.product", "name images thumbnail");

// ==========================================
// CREATE ORDER
// COD + ONLINE
// ==========================================

export const createOrder = async (req, res) => {
  try {
    const requestedItems = getRequestItems(req.body.items);

    const shippingAddress = getShippingAddress(req.body.shippingAddress);

    if (!validateShippingAddress(shippingAddress)) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete shipping details.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(shippingAddress.phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Indian mobile number.",
      });
    }

    if (!/^\d{6}$/.test(shippingAddress.pincode)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code.",
      });
    }

    const paymentMethod = String(req.body.paymentMethod || "COD").toUpperCase();

    if (!["COD", "ONLINE"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const productIds = requestedItems.map((item) => item.productId);

    const products = await Product.find({
      _id: { $in: productIds },
      isActive: { $ne: false },
    });

    const orderItems = buildOrderItems(requestedItems, products);

    const subtotal = Number(
      orderItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2),
    );

    // Keep shipping free here.
    // Change this calculation if your store introduces shipping charges.
    const shippingCharge = 0;
    const discount = 0;

    const totalAmount = Number(
      (subtotal + shippingCharge - discount).toFixed(2),
    );

    if (totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Order amount must be greater than zero.",
      });
    }

    // ======================================
    // ONLINE PAYMENT
    // ======================================

    if (paymentMethod === "ONLINE") {
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: `dt_${Date.now()}`,
        notes: {
          customerId: String(req.user._id),
        },
      });

      const order = await Order.create({
        customer: req.user._id,
        items: orderItems,
        shippingAddress,
        subtotal,
        shippingCharge,
        discount,
        totalAmount,
        paymentMethod: "ONLINE",
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        razorpayOrderId: razorpayOrder.id,
      });

      return res.status(201).json({
        success: true,
        message: "Payment order created successfully.",
        order,
        razorpay: {
          keyId: process.env.RAZORPAY_KEY_ID,
          razorpayOrderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      });
    }

    // ======================================
    // COD ORDER
    // ======================================

    const session = await mongoose.startSession();

    let createdOrder;

    try {
      await session.withTransaction(async () => {
        // Recheck and deduct stock atomically.
        for (const item of orderItems) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              isActive: { $ne: false },
              stock: { $gte: item.quantity },
            },
            {
              $inc: { stock: -item.quantity },
            },
            {
              new: true,
              session,
            },
          );

          if (!updatedProduct) {
            throw new Error(
              `${item.name} is no longer available in the requested quantity.`,
            );
          }
        }

        const orders = await Order.create(
          [
            {
              customer: req.user._id,
              items: orderItems,
              shippingAddress,
              subtotal,
              shippingCharge,
              discount,
              totalAmount,
              paymentMethod: "COD",
              paymentStatus: "PENDING",
              orderStatus: "CONFIRMED",
            },
          ],
          { session },
        );

        createdOrder = orders[0];
      });
    } finally {
      await session.endSession();
    }

    const populatedOrder = await populateOrder(
      Order.findById(createdOrder._id),
    );

    return res.status(201).json({
      success: true,
      message: "COD order placed successfully.",
      order: populatedOrder,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create your order.",
    });
  }
};

// ==========================================
// VERIFY RAZORPAY PAYMENT
// ==========================================

export const verifyOnlinePayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete.",
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      customer: req.user._id,
      paymentMethod: "ONLINE",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Idempotency: don't deduct stock twice.
    if (order.paymentStatus === "PAID") {
      return res.status(200).json({
        success: true,
        message: "Payment was already verified.",
        order,
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "This order has been cancelled.",
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Razorpay secret is not configured.");
    }

    // Verify Razorpay signature using HMAC SHA256.
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "utf8");
    const generatedBuffer = Buffer.from(generatedSignature, "utf8");

    if (
      receivedBuffer.length !== generatedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, generatedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    // Verify the payment directly with Razorpay.
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      Number(payment.amount) !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match the order.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(400).json({
        success: false,
        message:
          "Payment has not been captured yet. Please contact support if money was deducted.",
      });
    }

    const session = await mongoose.startSession();

    let verifiedOrder;

    try {
      await session.withTransaction(async () => {
        const currentOrder = await Order.findOne({
          _id: order._id,
          customer: req.user._id,
        }).session(session);

        if (!currentOrder) {
          throw new Error("Order not found.");
        }

        if (currentOrder.paymentStatus === "PAID") {
          verifiedOrder = currentOrder;
          return;
        }

        if (currentOrder.orderStatus === "CANCELLED") {
          throw new Error(
            "The order was cancelled before payment verification.",
          );
        }

        // Deduct stock only after successful payment.
        for (const item of currentOrder.items) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              isActive: { $ne: false },
              stock: { $gte: item.quantity },
            },
            {
              $inc: { stock: -item.quantity },
            },
            {
              new: true,
              session,
            },
          );

          if (!updatedProduct) {
            throw new Error(
              `${item.name} is no longer available in the required quantity. Payment was captured; contact support for resolution.`,
            );
          }
        }

        currentOrder.paymentStatus = "PAID";
        currentOrder.orderStatus = "CONFIRMED";
        currentOrder.razorpayPaymentId = razorpay_payment_id;
        currentOrder.paymentVerifiedAt = new Date();

        await currentOrder.save({ session });

        verifiedOrder = currentOrder;
      });
    } finally {
      await session.endSession();
    }

    const populatedOrder = await populateOrder(
      Order.findById(verifiedOrder._id),
    );

    return res.status(200).json({
      success: true,
      message: "Payment verified and order confirmed.",
      order: populatedOrder,
    });
  } catch (error) {
    console.error("PAYMENT VERIFICATION ERROR:", error);

    return res.status(400).json({
      success: false,
      message:
        error.message ||
        "Payment verification failed. Please contact support if money was deducted.",
    });
  }
};

// ==========================================
// GET CUSTOMER ORDERS
// ==========================================

export const getMyOrders = async (req, res) => {
  try {
    const orders = await populateOrder(
      Order.find({ customer: req.user._id }).sort({ createdAt: -1 }),
    );

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// ==========================================
// GET SINGLE ORDER
// ==========================================

export const getOrderById = async (req, res) => {
  try {
    const order = await populateOrder(Order.findById(req.params.id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const isOwner =
      String(order.customer?._id || order.customer) === String(req.user._id);

    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this order.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("GET ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order.",
    });
  }
};

// ==========================================
// GET ALL ORDERS — ADMIN
// ==========================================

export const getAllOrders = async (req, res) => {
  try {
    const orders = await populateOrder(Order.find().sort({ createdAt: -1 }));

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET ALL ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// ==========================================
// UPDATE ORDER STATUS — ADMIN
// ==========================================

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "This order is already cancelled.",
      });
    }

    if (
      order.paymentMethod === "ONLINE" &&
      order.paymentStatus === "PAID" &&
      orderStatus === "CANCELLED"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This online order has been paid. Process the refund before cancelling it.",
      });
    }

    if (orderStatus === "CANCELLED") {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          const currentOrder = await Order.findById(req.params.id).session(
            session,
          );

          if (!currentOrder) {
            throw new Error("Order not found.");
          }

          if (currentOrder.orderStatus === "CANCELLED") {
            throw new Error("This order is already cancelled.");
          }

          if (
            currentOrder.paymentMethod === "ONLINE" &&
            currentOrder.paymentStatus === "PAID"
          ) {
            throw new Error(
              "Refund the online payment before cancelling this order.",
            );
          }

          // COD stock was deducted when the order was created.
          // Unpaid ONLINE stock was not deducted.
          if (currentOrder.paymentMethod === "COD") {
            for (const item of currentOrder.items) {
              await Product.updateOne(
                { _id: item.product },
                { $inc: { stock: item.quantity } },
                { session },
              );
            }
          }

          currentOrder.orderStatus = "CANCELLED";

          if (currentOrder.paymentMethod === "ONLINE") {
            currentOrder.paymentStatus = "FAILED";
          }

          await currentOrder.save({ session });
        });
      } finally {
        await session.endSession();
      }
    } else {
      order.orderStatus = orderStatus;
      await order.save();
    }

    const updatedOrder = await populateOrder(Order.findById(req.params.id));

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("UPDATE ORDER STATUS ERROR:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update order status.",
    });
  }
};
