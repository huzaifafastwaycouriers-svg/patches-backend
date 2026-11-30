import mongoose, { Schema } from "mongoose";

const orderIssueSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      minlength: 2,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      minlength: 2,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    subject: {
      type: String,
      required: true,
      minlength: 3,
      trim: true,
    },
    problem: {
      type: String,
      required: true,
      minlength: 10,
      trim: true,
    },
    orderId: {
      type: String,
      required: true,
      trim: true,
    },
    images: [
      {
        type: String,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ["pending", "in-review", "resolved"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

const OrderIssue = mongoose.model("OrderIssue", orderIssueSchema);

export default OrderIssue;
