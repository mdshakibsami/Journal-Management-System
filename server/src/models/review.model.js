import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    editorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // Optional - may not be set when reviewer submits
    },

    commentsToEditor: { type: String }, // private notes
    commentsToAuthor: { type: String }, // visible to authors
    recommendation: {
      type: String,
      enum: ["accept", "minor_revision", "major_revision", "reject"],
    },

    reviewFile: String, // optional PDF review document
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Review = mongoose.model("Review", ReviewSchema);
