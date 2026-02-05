import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    abstract: { type: String, required: true },
    keywords: [String],

    // Article file PDFs
    manuscriptFile: { type: String, required: true },
    proofCopyFile: { type: String, default: null },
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
          enum: ["pending", "accepted", "rejected", "completed"],
          default: "pending",
        },
        invitationResponse: {
          type: String,
          enum: ["accepted", "rejected", "expired"],
          default: null,
        },
        respondedAt: { type: Date, default: null },
        invitationDeadline: { type: Date, default: null },
        reviewDeadline: { type: Date, default: null },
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

    // Acceptance metadata
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    acceptedAt: { type: Date, default: null },

    // Digital Object Identifier for scholarly identification
    doi: { type: String, unique: true, sparse: true },

    // Editor's comments to author when requesting revision (stored as array for multiple rounds)
    editorCommentsToAuthor: [
      {
        comment: { type: String, required: true },
        revisionType: {
          type: String,
          enum: ["minor_revision", "major_revision"],
        },
        date: { type: Date, default: Date.now },
        editorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],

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
  { timestamps: true },
);

export const Article = mongoose.model("Article", ArticleSchema);
