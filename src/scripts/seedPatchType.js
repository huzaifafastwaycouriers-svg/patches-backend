import mongoose from "mongoose";
import dotenv from "dotenv";
import { PatchType } from "../models/patchType.model.js";
import { DB_NAME } from "../constant.js";
import { PATCH_TYPE_DATA } from "../constants/patchType.constant.js";

dotenv.config({
  path: "./.env",
});

//run this script to seed categories into the database
// npm run seed:categories
async function seedPatchType() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables.");
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
    console.log("Connected.");

    for (const items of PATCH_TYPE_DATA) {
      // Upsert: slug match karega, existing update hoga, naya ban jayega
      await PatchType.findOneAndUpdate(
        { slug: items.slug },
        {
          title: items.title,
          slug: items.slug,
          pricingChart: items.pricingChart || {},
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
      console.log(`✓ Patch Type synced: ${items.title}`);
    }

    console.log(
      "All patch Type have been successfully seeded into the database!",
    );
    process.exit(0);
  } catch (error) {
    console.error("Error seeding categories:", error);
    process.exit(1);
  }
}

seedPatchType();
