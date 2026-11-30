import mongoose, { Schema } from "mongoose";
import slugify from "slugify";

export const PRICE_ORDER_STATUSES = [
  "New",
  "Contacted",
  "Artwork Review",
  "Quoted",
  "Proof Sent",
  "Proof Revision",
  "Proof Approved",
  "In Production",
  "Shipped",
  "Delivered",
  "On Hold",
  "Closed",
  "Cancelled",
];

const priceOrderSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    patchType: {
      type: String,
      required: true,
      trim: true,
    },
    dimension: {
      type: String,
      required: true,
      trim: true,
    },
    width: {
      type: Number,
      required: true,
      min: 0.01,
    },
    height: {
      type: Number,
      required: true,
      min: 0.01,
    },
    border: {
      type: String,
      required: true,
      trim: true,
    },
    backing: {
      type: String,
      required: true,
      trim: true,
    },
    coverage: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: PRICE_ORDER_STATUSES,
      default: "New",
    },
    slug: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

priceOrderSchema.pre("validate", function () {
  if (!this.slug && this.name) {
    const nameSlug = slugify(this.name, {
      lower: true,
      strict: true,
      trim: true,
    });
    this.slug = `${nameSlug}-${this._id.toString()}`;
  }
});

const PriceOrder = mongoose.model("PriceOrder", priceOrderSchema);

export default PriceOrder;
