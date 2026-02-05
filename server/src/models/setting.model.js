import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    aiScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
    plagiarismScore: {
      type: Number,
      default: 15,
      min: 0,
      max: 100,
    },
    formatting: {
      font: {
        type: String,
        trim: true,
        default: "",
      },
      fontSize: {
        type: Number,
        min: 6,
        max: 72,
        default: 12,
      },
      lineSpacing: {
        type: Number,
        min: 1,
        max: 3,
        default: 1.5,
      },
      citationStyle: {
        type: String,
        trim: true,
        default: "",
      },
    },
    contractInfo: {
      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
      },
      phone: {
        type: String,
        trim: true,
        default: "",
      },
    },
    heroSection: {
      title: {
        type: String,
        trim: true,
        default: "",
      },
      description: {
        type: String,
        trim: true,
        default: "",
      },
    },
    socialLinks: {
      facebook: {
        type: String,
        trim: true,
      },
      linkedin: {
        type: String,
        trim: true,
      },
    },
    callForPaperPdf: {
      type: String, 
      default: null,
    },
    callForPaperPdfs: [
      {
        path: { type: String, required: true },
        originalName: { type: String, default: "" },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Setting", settingSchema);
