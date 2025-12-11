import mongoose from "mongoose";

const IssueSchema = new mongoose.Schema(
  {
    volume: { type: Number, required: true },
    number: { type: Number, required: true },
    year: { type: Number, required: true },

    publishedDate: Date,

    // All articles assigned to this issue
    articles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Article",
      },
    ],

    coverImage: String,
    description: String,
  },
  { timestamps: true }
);
export const Issue = mongoose.model("Issue", IssueSchema);
