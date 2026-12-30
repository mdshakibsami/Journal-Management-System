import mongoose from "mongoose";

const IssueSchema = new mongoose.Schema(
  {
    volume: { type: Number, required: true },
    number: { type: Number, required: true },
    year: { type: Number, required: true },
    title: { type: String, trim: true, default: "" },

    publishedDate: Date,

    // All articles assigned to this issue
    articles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Article",
      },
    ],
    description: String,
  },
  { timestamps: true }
);

IssueSchema.index({ volume: 1, number: 1, year: 1 }, { unique: true });

export const Issue = mongoose.model("Issue", IssueSchema);
