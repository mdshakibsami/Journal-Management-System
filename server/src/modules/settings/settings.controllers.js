import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import Setting from "../../models/setting.model.js";

// ==================== CLOUDINARY IMPORTS ====================
import { uploadFileToCloudinary } from "../../Cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";

// ==================== FILE STORAGE MIGRATION ====================
// IMPORTANT: This module has been migrated from local disk storage to Cloudinary
// 
// OLD BEHAVIOR (Commented Out):
// - Files were stored in: /server/uploads/cfp/
// - Files were served via: /uploads/cfp/filename
// - Deletion used: fs.unlinkSync()
//
// NEW BEHAVIOR (Currently Active):
// - Files are stored on Cloudinary at: https://res.cloudinary.com/cloud_name/...
// - Files are accessed via Cloudinary URLs (automatic redirects)
// - Deletion uses Cloudinary API
//
// MIGRATION NOTES:
// 1. All new PDF uploads go to Cloudinary
// 2. Database stores Cloudinary URLs (not local paths)
// 3. Old local files can still be served via /uploads static route (for backward compatibility)
// 4. All new file access should use Cloudinary URLs from API responses
// ============================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const getPdfBufferFromPath = async (pdfPath) => {
  if (!pdfPath) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  if (pdfPath.startsWith("http://") || pdfPath.startsWith("https://")) {
    const response = await fetch(pdfPath);

    if (!response.ok) {
      throw new ApiError(404, "Call for Paper PDF not found");
    }

    return {
      buffer: Buffer.from(await response.arrayBuffer()),
      contentType: response.headers.get("content-type") || "application/pdf",
    };
  }

  const localFilePath = path.isAbsolute(pdfPath)
    ? pdfPath
    : path.join(process.cwd(), pdfPath);

  if (!fs.existsSync(localFilePath)) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  return {
    buffer: await fs.promises.readFile(localFilePath),
    contentType: "application/pdf",
  };
};

// Get settings
export const getSettings = asyncHandler(async (req, res) => {
  let settings = await Setting.findOne();

  // If no settings exist, create default settings
  if (!settings) {
    settings = await Setting.create({
      aiScore: 70,
      plagiarismScore: 15,
      formatting: {
        font: "",
        fontSize: 12,
        lineSpacing: 1.5,
        citationStyle: "",
      },
      contractInfo: {
        email: "",
        phone: "",
      },
      heroSection: {
        title: "",
        description: "",
      },
      socialLinks: {
        facebook: "",
        linkedin: "",
      },
      callForPaperPdfs: [],
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, settings, "Settings retrieved successfully"));
});

// Update settings
export const updateSettings = asyncHandler(async (req, res) => {
  const {
    aiScore,
    plagiarismScore,
    formatting,
    contractInfo,
    heroSection,
    socialLinks,
  } = req.body;

  const isValidNumber = (value) => Number.isFinite(value);
  const isValidEmail = (value) =>
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const isValidPhone = (value) =>
    typeof value === "string" &&
    /^[+()\-\s\d]{6,20}$/.test(value);
  const isValidUrl = (value) =>
    typeof value === "string" && /^https?:\/\//i.test(value);

  if (aiScore !== undefined) {
    const ai = Number(aiScore);
    if (!isValidNumber(ai) || ai < 0 || ai > 100) {
      throw new ApiError(400, "AI score must be a number between 0 and 100");
    }
  }

  if (plagiarismScore !== undefined) {
    const plagiarism = Number(plagiarismScore);
    if (!isValidNumber(plagiarism) || plagiarism < 0 || plagiarism > 100) {
      throw new ApiError(
        400,
        "Plagiarism score must be a number between 0 and 100",
      );
    }
  }

  if (formatting?.font !== undefined && formatting.font !== "") {
    if (typeof formatting.font !== "string" || formatting.font.length > 100) {
      throw new ApiError(400, "Font must be a valid string");
    }
  }

  if (formatting?.fontSize !== undefined) {
    const size = Number(formatting.fontSize);
    if (!isValidNumber(size) || size < 6 || size > 72) {
      throw new ApiError(
        400,
        "Font size must be a number between 6 and 72",
      );
    }
  }

  if (formatting?.lineSpacing !== undefined) {
    const spacing = Number(formatting.lineSpacing);
    if (!isValidNumber(spacing) || spacing < 1 || spacing > 3) {
      throw new ApiError(
        400,
        "Line spacing must be a number between 1 and 3",
      );
    }
  }

  if (
    formatting?.citationStyle !== undefined &&
    formatting.citationStyle !== ""
  ) {
    if (
      typeof formatting.citationStyle !== "string" ||
      formatting.citationStyle.length > 100
    ) {
      throw new ApiError(400, "Citation style must be a valid string");
    }
  }

  if (contractInfo?.email !== undefined && contractInfo.email !== "") {
    if (!isValidEmail(contractInfo.email)) {
      throw new ApiError(400, "Invalid contract email format");
    }
  }

  if (contractInfo?.phone !== undefined && contractInfo.phone !== "") {
    if (!isValidPhone(contractInfo.phone)) {
      throw new ApiError(400, "Invalid contract phone format");
    }
  }

  if (heroSection?.title !== undefined && heroSection.title !== "") {
    if (typeof heroSection.title !== "string" || heroSection.title.length > 80) {
      throw new ApiError(400, "Hero title must be 80 characters or less");
    }
  }

  if (
    heroSection?.description !== undefined &&
    heroSection.description !== ""
  ) {
    if (
      typeof heroSection.description !== "string" ||
      heroSection.description.length > 180
    ) {
      throw new ApiError(400, "Hero description must be 180 characters or less");
    }
  }

  if (socialLinks?.facebook !== undefined && socialLinks.facebook !== "") {
    if (!isValidUrl(socialLinks.facebook)) {
      throw new ApiError(400, "Facebook link must be a valid URL");
    }
  }

  if (socialLinks?.linkedin !== undefined && socialLinks.linkedin !== "") {
    if (!isValidUrl(socialLinks.linkedin)) {
      throw new ApiError(400, "LinkedIn link must be a valid URL");
    }
  }

  let settings = await Setting.findOne();

  if (!settings) {
    // Create new settings if none exist
    settings = await Setting.create({
      aiScore,
      plagiarismScore,
      formatting,
      contractInfo,
      heroSection,
      socialLinks,
    });
  } else {
    // Update existing settings
    if (aiScore !== undefined) settings.aiScore = aiScore;
    if (plagiarismScore !== undefined)
      settings.plagiarismScore = plagiarismScore;
    if (formatting)
      settings.formatting = { ...settings.formatting, ...formatting };
    if (contractInfo)
      settings.contractInfo = { ...settings.contractInfo, ...contractInfo };
    if (heroSection)
      settings.heroSection = { ...settings.heroSection, ...heroSection };
    if (socialLinks)
      settings.socialLinks = { ...settings.socialLinks, ...socialLinks };

    await settings.save();
  }

  return res
    .status(200)
    .json(new ApiResponse(200, settings, "Settings updated successfully"));
});

// Upload Call for Paper PDF
export const uploadCallForPaperPdf = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please upload a PDF file");
  }

  try {
    // ==================== NEW CLOUDINARY UPLOAD ====================
    const uploadResult = await uploadFileToCloudinary(
      req.file,
      "JMS/cfp",
      "raw"
    );

    const filePath = uploadResult.url;

    let settings = await Setting.findOne();

    if (!settings) {
      settings = await Setting.create({
        callForPaperPdf: filePath,
        callForPaperPdfs: [
          {
            path: filePath,
            originalName: req.file.originalname || req.file.filename,
            uploadedAt: new Date(),
          },
        ],
      });
    } else {
      if (!Array.isArray(settings.callForPaperPdfs)) {
        settings.callForPaperPdfs = [];
      }

      settings.callForPaperPdfs.push({
        path: filePath,
        originalName: req.file.originalname || req.file.filename,
        uploadedAt: new Date(),
      });

      // Keep latest path for backward compatibility
      settings.callForPaperPdf = filePath;
      await settings.save();
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { pdfPath: filePath },
          "Call for Paper PDF uploaded successfully",
        ),
      );
  } catch (error) {
    throw new ApiError(500, "Error uploading CFP PDF: " + error.message);
  }
});

// Get Call for Paper PDF
export const getCallForPaperPdf = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();

  const latestPdf =
    settings?.callForPaperPdfs?.length
      ? settings.callForPaperPdfs[settings.callForPaperPdfs.length - 1]
      : settings?.callForPaperPdf
        ? {
            path: settings.callForPaperPdf,
          }
        : null;

  if (!latestPdf?.path) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  const { buffer, contentType } = await getPdfBufferFromPath(latestPdf.path);

  res.setHeader("Content-Type", contentType);
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${latestPdf.originalName || "call-for-paper.pdf"}"`,
  );
  res.setHeader("Content-Length", buffer.length);
  return res.status(200).send(buffer);
});

// Get latest Call for Paper PDF (metadata)
export const getLatestCallForPaperPdf = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();

  const latestPdf =
    settings?.callForPaperPdfs?.length
      ? settings.callForPaperPdfs[settings.callForPaperPdfs.length - 1]
      : settings?.callForPaperPdf
        ? {
            path: settings.callForPaperPdf,
            originalName: "call-for-paper.pdf",
            uploadedAt: settings.updatedAt,
          }
        : null;

  if (!latestPdf?.path) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, latestPdf, "Latest PDF retrieved"));
});

// Get all Call for Paper PDFs (metadata list)
export const getCallForPaperPdfList = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search = "" } = req.query;
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const settings = await Setting.findOne();

  let list = settings?.callForPaperPdfs || [];
  if (!list.length && settings?.callForPaperPdf) {
    list = [
      {
        path: settings.callForPaperPdf,
        originalName: "call-for-paper.pdf",
        uploadedAt: settings.updatedAt,
      },
    ];
  }

  const normalized = list.map((item) => ({
    _id: item._id,
    path: item.path,
    originalName: item.originalName || "call-for-paper.pdf",
    uploadedAt: item.uploadedAt,
  }));

  const filtered = search
    ? normalized.filter((item) =>
        (item.originalName || "").toLowerCase().includes(search.toLowerCase()),
      )
    : normalized;

  const total = filtered.length;
  const start = (pageNum - 1) * limitNum;
  const items = filtered
    .slice()
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    .slice(start, start + limitNum);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        items,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
      "PDF list retrieved",
    ),
  );
});

// Delete Call for Paper PDF (admin)
export const deleteCallForPaperPdf = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const settings = await Setting.findOne();

  if (!settings || !settings.callForPaperPdfs?.length) {
    throw new ApiError(404, "No Call for Paper PDFs found");
  }

  const target = settings.callForPaperPdfs.id(id);
  if (!target) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  const filePath = target.path;
  settings.callForPaperPdfs = settings.callForPaperPdfs.filter(
    (item) => item._id.toString() !== id,
  );

  // Update latest pointer
  const latest = settings.callForPaperPdfs.length
    ? settings.callForPaperPdfs[settings.callForPaperPdfs.length - 1].path
    : null;
  settings.callForPaperPdf = latest;

  await settings.save();

  // ==================== NEW CLOUDINARY DELETION ====================
  if (filePath && filePath.includes("cloudinary.com")) {
    try {
      await deleteFileIfExists(filePath, "raw");
      console.log("File deleted from Cloudinary:", filePath);
    } catch (err) {
      console.error("Error deleting from Cloudinary:", err);
      // Don't throw - continue even if deletion fails
    }
  }
  
  // ==================== OLD LOCAL FILE DELETION (COMMENTED OUT) ====================
  // This code was used to delete files from local disk storage
  // Kept for reference and backup purposes
  /*
  if (filePath) {
    const absolutePath = path.join(__dirname, "../../../", filePath);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  }
  */

  return res
    .status(200)
    .json(new ApiResponse(200, settings.callForPaperPdfs, "PDF deleted"));
});
