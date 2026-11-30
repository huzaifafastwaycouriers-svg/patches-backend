import mongoose, { Schema } from "mongoose";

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
const freeQouteSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    budget: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: PRICE_ORDER_STATUSES,
      default: "New",
    },
    application: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const FreeQoute = mongoose.model("FreeQoute", freeQouteSchema);
