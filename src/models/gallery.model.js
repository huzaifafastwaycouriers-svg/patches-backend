import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const gallerySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    patch_type: {
      type: Schema.Types.ObjectId,
      ref: "PatchType",
    },
  },
  {
    timestamps: true,
  },
);

gallerySchema.plugin(mongooseAggregatePaginate);

export const Gallery = mongoose.model("Gallery", gallerySchema);
