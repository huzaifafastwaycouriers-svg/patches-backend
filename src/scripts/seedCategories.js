import mongoose from "mongoose";
import dotenv from "dotenv";
import { Category } from "../models/category.model.js";
import { CATEGORIES_DATA } from "../constants/categoriesData.constant.js";
import { DB_NAME } from "../constant.js";

dotenv.config({
  path: "./.env",
});

//run this script to seed categories into the database
// npm run seed:categories
async function seedCategories() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables.");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
    console.log("Connected.");

    for (const cat of CATEGORIES_DATA) {
      // Upsert: slug match karega, existing update hoga, naya ban jayega
      await Category.findOneAndUpdate(
        { slug: cat.slug },
        {
          title: cat.title,
          slug: cat.slug,
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
      console.log(`✓ Category synced: ${cat.title}`);
    }

    console.log(
      "All categories have been successfully seeded into the database!",
    );
    process.exit(0);
  } catch (error) {
    console.error("Error seeding categories:", error);
    process.exit(1);
  }
}

seedCategories();
