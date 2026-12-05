import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../src/models/User.js";

async function seedAdmin() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();

    const password = process.env.ADMIN_PASSWORD;

    if (password.length < 12) {
      throw new Error("Set ADMIN_PASSWORD to at least 12 characters");
    }

    const existing = await User.findOne({
      email,
    });

    if (existing) {
      existing.name = process.env.ADMIN_NAME || existing.name;

      existing.role = "admin";

      existing.password = await bcrypt.hash(password, 12);

      await existing.save();

      console.log("Existing account updated as admin.");
    } else {
      await User.create({
        name: process.env.ADMIN_NAME || "Store Admin",

        email,

        password: await bcrypt.hash(password, 12),

        role: "admin",
      });

      console.log("Admin account created.");
    }
  } catch (error) {
    console.error("Admin seed failed:", error.message);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
