import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { pinoHttp } from "pino-http";
import errorHandler from "./middlewares/errorHandler.js";
import { ApiError } from "./utils/ApiError.js";
import { logger } from "./utils/logger.js";
import authRouter from "./modules/auth/auth.routes.js";
import profileRouter from "./modules/profile/profile.routes.js";
import articleRouter from "./modules/article/article.routes.js";
import adminRouter from "./modules/admin/admin.routes.js";
import settingsRouter from "./modules/settings/settings.routes.js";
import { globalApiLimiter } from "./middlewares/rateLimiters.js";
import { originValidation } from "./middlewares/originValidation.js";
import { JSON_BODY_LIMIT } from "./constants/limits.js";

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  pinoHttp({
    logger,
    autoLogging:
      process.env.NODE_ENV === "test"
        ? false
        : {
            ignore: (req) => req.url === "/",
          },
  }),
);
app.use(express.json({ limit: JSON_BODY_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: JSON_BODY_LIMIT }));

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  }),
);

app.use(cookieParser());

// Legacy uploads remain available locally; new uploads are stored on Cloudinary.
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/", (req, res) => {
  res.send("Server is running....");
});

app.use("/api", globalApiLimiter);
app.use("/api", originValidation);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/profile", profileRouter);
app.use("/api/v1/articles", articleRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/settings", settingsRouter);

app.use("/api", (req, res, next) => {
  next(new ApiError(404, "API route not found"));
});

app.use(errorHandler);

export default app;
