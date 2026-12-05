import mongoose from "mongoose";
import Product from "../models/Product.js";
import { CATEGORY_NAMES } from "../constants/categories.js";
import { createSlug } from "../utils/createSlug.js";

// ==========================================
// VALIDATE PRODUCT DATA
// ==========================================

function validateProductBody(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name?.trim()) {
      errors.push("Product name is required");
    }
  }

  if (!isUpdate || body.description !== undefined) {
    if (!body.description?.trim()) {
      errors.push("Description is required");
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!CATEGORY_NAMES.includes(body.category)) {
      errors.push("Choose a valid category");
    }
  }

  if (body.price !== undefined) {
    if (
      body.price === "" ||
      !Number.isFinite(Number(body.price)) ||
      Number(body.price) < 0
    ) {
      errors.push("A valid non-negative price is required");
    }
  }

  if (body.stock !== undefined) {
    if (
      body.stock === "" ||
      !Number.isInteger(Number(body.stock)) ||
      Number(body.stock) < 0
    ) {
      errors.push("Stock must be a non-negative whole number");
    }
  }

  if (
    body.compareAtPrice !== undefined &&
    body.compareAtPrice !== null &&
    body.compareAtPrice !== ""
  ) {
    if (
      !Number.isFinite(Number(body.compareAtPrice)) ||
      Number(body.compareAtPrice) < 0
    ) {
      errors.push("Compare-at price must be a non-negative number");
    }
  }

  return errors;
}

// ==========================================
// GET ALL ACTIVE PRODUCTS
// ==========================================

export async function getProducts(req, res, next) {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      featured,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    if (category) {
      filter.category = new RegExp(`^${String(category).trim()}$`, "i");
    }

    if (search) {
      filter.$text = { $search: String(search) };
    }

    if (featured === "true") {
      filter.isFeatured = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Math.max(0, Number(minPrice) || 0);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Math.max(0, Number(maxPrice) || 0);
      }
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));

    const sortOptions = {
      newest: { createdAt: -1 },
      price_low: { price: 1 },
      price_high: { price: -1 },
      name: { name: 1 },
    };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize)
        .lean(),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        pages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET SINGLE PUBLIC PRODUCT BY SLUG
// ==========================================

export async function getProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// ADMIN: GET PRODUCT BY ID FOR EDITING
// ==========================================

export async function getProductById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// CREATE PRODUCT
// ==========================================

export async function createProduct(req, res, next) {
  try {
    const errors = validateProductBody(req.body);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: errors.join(". "),
      });
    }

    const slug = createSlug(req.body.slug || req.body.name);

    const duplicate = await Product.findOne({ slug });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "A product with this URL slug already exists",
      });
    }

    const product = await Product.create({
      ...req.body,
      slug,
      price: Number(req.body.price),
      compareAtPrice:
        req.body.compareAtPrice === "" || req.body.compareAtPrice === undefined
          ? null
          : Number(req.body.compareAtPrice),
      grossWeight:
        req.body.grossWeight === "" || req.body.grossWeight === undefined
          ? null
          : Number(req.body.grossWeight),
      netWeight:
        req.body.netWeight === "" || req.body.netWeight === undefined
          ? null
          : Number(req.body.netWeight),
      stock: Number(req.body.stock ?? 0),
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// UPDATE PRODUCT
// ==========================================

export async function updateProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const errors = validateProductBody(req.body, true);

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: errors.join(". "),
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const updates = { ...req.body };

    delete updates._id;
    delete updates.createdBy;
    delete updates.__v;
    delete updates.createdAt;

    // Generate a new slug only if the product name changes
    if (updates.name && updates.name.trim() !== product.name) {
      updates.slug = createSlug(updates.name);
    }

    if (updates.slug) {
      const duplicate = await Product.findOne({
        slug: updates.slug,
        _id: { $ne: product._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another product already uses this URL slug",
        });
      }
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    if (updates.compareAtPrice !== undefined) {
      updates.compareAtPrice =
        updates.compareAtPrice === "" || updates.compareAtPrice === null
          ? null
          : Number(updates.compareAtPrice);
    }

    if (updates.stock !== undefined) {
      updates.stock = Number(updates.stock);
    }

    if (updates.grossWeight !== undefined) {
      updates.grossWeight =
        updates.grossWeight === "" || updates.grossWeight === null
          ? null
          : Number(updates.grossWeight);
    }

    if (updates.netWeight !== undefined) {
      updates.netWeight =
        updates.netWeight === "" || updates.netWeight === null
          ? null
          : Number(updates.netWeight);
    }

    Object.assign(product, updates);

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// DELETE PRODUCT (SOFT DELETE)
// ==========================================

export async function deleteProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true, runValidators: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product moved out of the active catalogue",
    });
  } catch (error) {
    next(error);
  }
}
