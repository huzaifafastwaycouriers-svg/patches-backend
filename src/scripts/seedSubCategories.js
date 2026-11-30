import dotenv from "dotenv";
import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import { SUBCATEGORIES_DATA } from "../constants/subCategoriesData.constant.js";
import { DB_NAME } from "../constant.js";
import { SubCategory } from "../models/subCategory.model.js";

dotenv.config({
  path: "./.env",
});

async function seedSubcategories() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables.");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
    console.log("Connected.");

    for (const item of SUBCATEGORIES_DATA) {
      const parentCategory = await Category.findOne({
        slug: item.categorySlug,
      });

      if (!parentCategory) {
        console.log(
          `⚠️ Parent category not found for slug: "${item.categorySlug}". Skipping "${item.name}".`,
        );
        continue;
      }

      const newSubCategory = await SubCategory.findOneAndUpdate(
        { slug: item.slug },
        {
          // 1. Yeh fields HAR DAFA update hongi (script chalne par pricing aur reference sync rahega)
          $set: {
            title: item.name,
            pricingChart: item.pricingKey || {},
            parentCategory: parentCategory._id,
          },
          // 2. Yeh fields SIRF PEHLI BAAR banengi. Agar record pehle se exist karta hai toh admin ka content SAFE rahega
          $setOnInsert: {
            description: `${item.name} patch description`,
            productDetail: `${item.name} patch product details`,
            faqs: [{ q: "", a: "" }],
            coverages: [],
            backings: [],
            borderTypes: [],
            isActive: true,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
        },
      );

      if (newSubCategory) {
        await Category.findByIdAndUpdate(parentCategory._id, {
          $addToSet: { subCategories: newSubCategory._id },
        });
      }

      console.log(
        `✓ Subcategory synced: ${item.name} -> (Category: ${parentCategory.title})`,
      );
    }

    console.log("\nAll subcategories have been successfully seeded!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding subcategories:", error);
    process.exit(1);
  }
}

seedSubcategories();
