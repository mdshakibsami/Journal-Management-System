import mongoose from "mongoose";
import { Review } from "./review.model.js";

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    abstract: { type: String, required: true },
    keywords: [String],

    // Article file PDFs
    manuscriptFile: { type: String, required: true },
    coverImage: { type: String, required: true }, // Excluded
    owner: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    },

    // Authors (first entry = primary author)
    authors: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: false, // allow external authors
        },
        name: { type: String, required: true },
        affiliation: String,
        ORCID: String,
        email: String,
        isCorresponding: { type: Boolean, default: false },
      },
    ],

    // Versioning
    version: { type: Number, default: 1 },

    // Status Lifecycle
    status: {
      type: String,
      enum: [
        "submitted",
        "editor_assigned",
        "under_review",
        "revision_required",
        "revised",
        "accepted",
        "rejected",
        "published",
      ],
      default: "submitted",
    },

    assignedReviewers: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        assignedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        assignedAt: { type: Date, default: Date.now },
        status: {
          type: String,
          enum: ["pending", "completed"],
          default: "pending",
        },
      },
    ],

    // Reviews (array of ObjectIds from Review model)
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    // If published: linked to an issue
    issue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
    },

    publishedDate: Date,

    // Activity log / submission history
    history: [
      {
        action: String,
        date: { type: Date, default: Date.now },
        comment: String,
        editorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      },
    ],
  },
  { timestamps: true }
);

export const Article = mongoose.model("Article", ArticleSchema);
