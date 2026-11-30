import mongoose, { Schema } from "mongoose";

import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import slugify from "slugify";

const subCategorySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    productDetail: {
      type: String,
      required: true,
    },

    coverages: [{ type: String }],
    backings: [{ type: String }],

    borderTypes: [{ type: String }],

    faqs: {
      type: [
        {
          q: {
            type: String,
            trim: true,
            default: "",
          },
          a: {
            type: String,
            trim: true,
            default: "",
          },
        },
      ],
      default: [{ q: "", a: "" }],
    },

    pricingChart: {
      type: Object,
      default: {},
    },
    coverImage: {
      type: String,
    },
    images: [
      {
        type: String,
        trim: true,
      },
    ],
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
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: "Category",
    },
  },
  {
    timestamps: true,
  },
);

subCategorySchema.pre("save", async function () {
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
subCategorySchema.plugin(mongooseAggregatePaginate);
export const SubCategory = mongoose.model("SubCategory", subCategorySchema);
