import Category from "../models/Category.js";
import Product from "../models/Product.js";

import { CATEGORY_NAMES, CATEGORY_FIELDS } from "../constants/categories.js";

export async function getCategories(req, res, next) {
  try {
    const categories = await Promise.all(
      CATEGORY_NAMES.map(async (name) => ({
        name,

        slug: name.toLowerCase(),

        fields: CATEGORY_FIELDS[name],

        productCount: await Product.countDocuments({
          category: name,
          isActive: true,
        }),
      })),
    );

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
}
