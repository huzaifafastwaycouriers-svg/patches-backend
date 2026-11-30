import mongoose, { Schema } from "mongoose";

import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import slugify from "slugify";

const patchTypeSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },

    coverages: [{ type: String }],
    backings: [{ type: String }],

    borderTypes: [{ type: String }],

    pricingChart: {
      type: Object,
      default: {},
    },
    coverImage: {
      type: String,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

patchTypeSchema.pre("save", async function () {
  if (this.isModified("title")) {
    const baseSlug = slugify(this.title, {
      lower: true,
      strict: true,
      trim: true,
    });

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.slug = `${baseSlug}-${randomNum}`;
  }
});

patchTypeSchema.plugin(mongooseAggregatePaginate);

export const PatchType = mongoose.model("PatchType", patchTypeSchema);
