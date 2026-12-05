import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Customer / Admin Name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    // Email Address
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    // Phone Number
    phone: {
      type: String,
      trim: true,
      default: "",
    },

    // Password (excluded from queries by default)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    // User Role
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
