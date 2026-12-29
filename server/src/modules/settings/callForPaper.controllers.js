import path from "path";
import fs from "fs";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import Setting from "../../models/setting.model.js";
import { uploadFileToCloudinary } from "../../cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import { parsePagination } from "../../utils/pagination.js";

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
  };
};

// Get settings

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
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Error uploading CFP PDF");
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

  const { buffer } = await getPdfBufferFromPath(latestPdf.path);

  res.setHeader("Content-Type", "application/pdf");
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
  const { search = "" } = req.query;
  const { pageNum, limitNum } = parsePagination(req.query);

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

  if (filePath) {
    await deleteFileIfExists(filePath, "raw");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, settings.callForPaperPdfs, "PDF deleted"));


});
