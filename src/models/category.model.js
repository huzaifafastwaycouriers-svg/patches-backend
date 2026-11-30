import mongoose, { Schema } from "mongoose";

import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import slugify from "slugify";

const categorySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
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
    subCategories: [
      {
        type: Schema.Types.ObjectId,
        ref: "SubCategory",
      },
    ],
  },
  {
    timestamps: true,
  },
);

categorySchema.pre("save", async function (next) {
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
categorySchema.plugin(mongooseAggregatePaginate);
export const Category = mongoose.model("Category", categorySchema);
