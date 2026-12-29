import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import {
  ALL_ROLES,
  REQUESTABLE_ROLES,
  ROLE_REQUEST_STATUS,
  ROLES,
} from "../constants/roles.js";

// ========================= Sub-schemas ========================= //

const roleRequestSchema = new mongoose.Schema(
  {
    requestedRole: {
      type: String,
      enum: REQUESTABLE_ROLES,
      required: true,
    },
    reason: { type: String, trim: true },
    status: {
      type: String,
      enum: Object.values(ROLE_REQUEST_STATUS),
      default: ROLE_REQUEST_STATUS.PENDING,
    },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String, trim: true },
  },
  { _id: false }
);

const socialLinksSchema = new mongoose.Schema(
  {
    linkedin: { type: String, default: "" },
    googleScholar: { type: String, default: "" },
    researchGate: { type: String, default: "" },
    personalWebsite: { type: String, default: "" },
  },
  { _id: false }
);

// ========================= Main User Schema ========================= //

const userSchema = new mongoose.Schema(
  {
    // ---------- Basic Information ----------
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

    // ---------- Academic / Professional Info ----------
    organization: { type: String, trim: true },
    ORCID: { type: String, trim: true },
    expertise: { type: [String], default: [] },
    bio: { type: String, trim: true, maxlength: 1000 },
    profileImage: { type: String, default: "" },

    // ---------- Access Control ----------
    role: {
      type: String,
      enum: ALL_ROLES,
      default: ROLES.AUTHOR,
    },
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false },

    // ---------- Email Verification ----------
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },

    // ---------- Social & Requests ----------
    roleRequest: { type: roleRequestSchema, default: null },
    socialLinks: { type: socialLinksSchema, default: {} },

    // ---------- Tokens ----------
    refreshToken: { type: String, select: false },

    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date },

    emailChangeToken: { type: String, select: false },
    emailChangeTokenExpires: { type: Date },

    pendingEmail: { type: String },
    newEmailChangeToken: { type: String, select: false },
    newEmailChangeTokenExpires: { type: Date },

    // ---------- Activity Tracking ----------
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
  }
);

// ========================= Middleware ========================= //

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// ========================= Instance Methods ========================= //

userSchema.methods.isPasswordCorrect = async function (password) {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      username: this.username,
      email: this.email,
      role: this.role,
      jti: randomUUID(),
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id, jti: randomUUID() },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    },
  );
};

export const User = mongoose.model("User", userSchema);
