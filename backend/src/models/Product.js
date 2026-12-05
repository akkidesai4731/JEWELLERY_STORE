import mongoose from "mongoose";
import { CATEGORY_NAMES } from "../constants/categories.js";

// Product specification schema
const specificationSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      required: true,
    },

    value: {
      type: String,
      trim: true,
      required: true,
    },
  },
  { _id: false },
);

// Main product schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: CATEGORY_NAMES,
      index: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    metal: {
      type: String,
      trim: true,
      default: "Gold",
    },

    purity: {
      type: String,
      trim: true,
      default: "",
    },

    grossWeight: {
      type: Number,
      min: 0,
      default: null,
    },

    netWeight: {
      type: Number,
      min: 0,
      default: null,
    },

    stock: {
      type: Number,
      min: 0,
      default: 0,
    },

    // Cloudinary image URLs
    images: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (images) => images.length <= 10,
        message: "Maximum 10 images allowed",
      },
      default: [],
    },

    thumbnail: {
      type: String,
      trim: true,
      default: "",
    },

    // Cloudinary public IDs for image management
    imagePublicIds: {
      type: [String],
      default: [],
    },

    thumbnailPublicId: {
      type: String,
      default: "",
    },

    highlights: {
      type: [String],
      default: [],
    },

    specifications: {
      type: [specificationSchema],
      default: [],
    },

    categoryDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Search index
productSchema.index({
  name: "text",
  description: "text",
});

// Category and price filtering index
productSchema.index({
  category: 1,
  isActive: 1,
  price: 1,
});

const Product = mongoose.model("Product", productSchema);

export default Product;
