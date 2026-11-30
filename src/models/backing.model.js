import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
import slugify from "slugify";

const backingSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
    },
    image: {
      type: String,
    },
    pdf: {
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

backingSchema.pre("save", function (next) {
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

backingSchema.plugin(mongooseAggregatePaginate);

export const Backing = mongoose.model("Backing", backingSchema);
