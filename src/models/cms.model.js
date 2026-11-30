import mongoose, { Schema } from "mongoose";
const cmsSectionSchema = new Schema(
  {
    pageSlug: {
      type: String,
      required: true,
      trim: true,
      index: true, // e.g. 'pvc', 'embroidered'
    },
    sectionType: {
      type: String,
      required: true,
      trim: true, // e.g. 'hero', 'faq', 'gallery', 'pricing'
    },

    data: {
      type: mongoose.Schema.Types.Mixed, // Flexible JSON object
      default: {},
    },
  },
  { timestamps: true },
);

cmsSectionSchema.index({ pageSlug: 1, sectionType: 1 }, { unique: true });
export const Cms = mongoose.model("Cms", cmsSectionSchema);
