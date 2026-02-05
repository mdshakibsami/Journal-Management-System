import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import Setting from "../../models/setting.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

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

  const filePath = `uploads/cfp/${req.file.filename}`;

  let settings = await Setting.findOne();

  if (!settings) {
    settings = await Setting.create({
      callForPaperPdf: filePath,
    });
  } else {
    // Delete old file if it exists and is different
    if (settings.callForPaperPdf && settings.callForPaperPdf !== filePath) {
      const oldFilePath = path.join(
        __dirname,
        "../../../",
        settings.callForPaperPdf,
      );
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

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
});

// Get Call for Paper PDF
export const getCallForPaperPdf = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();

  if (!settings || !settings.callForPaperPdf) {
    throw new ApiError(404, "Call for Paper PDF not found");
  }

  const filePath = path.join(__dirname, "../../../", settings.callForPaperPdf);

  if (!fs.existsSync(filePath)) {
    throw new ApiError(404, "PDF file not found on server");
  }

  res.sendFile(filePath);
});
