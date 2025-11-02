import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const roleRequestSchema = new mongoose.Schema(
  {
    requestedRole: {
      type: String,
      enum: ["reviewer", "editor"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
  },
  { _id: false }
);

const socialLinksSchema = new mongoose.Schema(
  {
    linkedin: { type: String },
    googleScholar: { type: String },
    researchGate: { type: String },
    personalWebsite: { type: String },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [
        /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
        "Please enter a valid email address",
      ],
    },

    password: { type: String, required: true, select: false },

    // Academic / Profile Info
    organization: { type: String },
    ORCID: { type: String },
    expertise: [{ type: String }],
    bio: { type: String },
    profileImage: { type: String },

    // Access Control
    role: {
      type: String,
      enum: ["author", "reviewer", "editor", "admin"],
      default: "author",
    },
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },

    // Email Verification
    emailVerified: { type: Boolean, default: false },
    verificationToken: { type: String },

    // Requests and Social Profiles
    roleRequests: [roleRequestSchema],
    socialLinks: socialLinksSchema,

    // Tracking and token
    refreshToken: { type: String },
    // password reset token (hashed) and expiry for forgot-password flow
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
  }
);


// before save hash password
userSchema.pre("save", async function (next) {
  // Hash only if password was modified or is new
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// methods
userSchema.methods.isPasswordCorrect = async function (password) {
  if (!this.password) return false;
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { _id: this._id, username: this.username, email: this.email },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign({ _id: this._id }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
  });
};

// Export model
export const User = mongoose.model("User", userSchema);
