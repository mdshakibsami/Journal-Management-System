import express from "express";
import cors from "cors";
import helmet from "helmet";
import errorHandler from "./middlewares/errorHandler.js";
import { ApiError } from "./utils/ApiError.js";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

// __dirname fix for ES Modules (for deploy)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//========================= All Middlewares  ============================

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE","PATCH"],
    credentials: true,
  }),
);



app.use(morgan("dev"));

app.use(cookieParser());

// ==================== Static Files (Uploads - LOCAL & CLOUDINARY) =======================
// NOTE: Files are now primarily stored on Cloudinary. This static serve is kept as backup.
// For new uploads, files are stored at: https://res.cloudinary.com/cloud_name/...
// This line allows any old local files to still be served if they exist locally.
// ==================== OLD CODE (Kept for Backward Compatibility) ====================
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
// ==================== NEW: All new files go to Cloudinary ====================
// To access files: Use the Cloudinary URLs returned from API responses

// =========================== API Routes ==========================

app.get("/", (req, res) => {
  res.send("Server is running....");
});

// =========================== Import Statements  and Routes========
import authRouter from "./modules/auth/auth.routes.js";
import profileRouter from "./modules/profile/profile.routes.js";
import articleRouter from "./modules/article/article.routes.js";
import adminRouter from "./modules/admin/admin.routes.js";
import settingsRouter from "./modules/settings/settings.routes.js";

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/profile", profileRouter);
app.use("/api/v1/articles", articleRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/settings", settingsRouter);

//======================= Custom 404 and error Middlewares ==========

// app.use((req, res, next) => {
//   next(new ApiError(404, "Route not found"));
// });

// ================= API 404 =================
app.use("/api", (req, res, next) => {
  next(new ApiError(404, "API route not found"));
});

// ================= Frontend (React) Serve =================

// // Serve static React build
// app.use(express.static(path.join(__dirname, "../../Client/dist")));

// // SPA fallback (FIXED for Render / Express v5 compatibility)
// app.get(/.*/, (req, res) => {
//   res.sendFile(path.join(__dirname, "../../Client/dist/index.html"));
// });

// Error Handler
app.use(errorHandler);

export default app;