import { Router } from "express";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import { uploadProductImages } from "../controllers/uploadController.js";

const router = Router();

router.post(
  "/",
  protect,
  adminOnly,
  upload.array("images", 10),
  uploadProductImages,
);

export default router;
