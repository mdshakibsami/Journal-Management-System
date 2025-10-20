import express from "express";
import cors from "cors";
import helmet from "helmet";
import errorHandler from "./middlewares/errorHandler.js";
import { ApiError } from "./utils/ApiError.js";
import morgan from "morgan";

const app = express();

//========================= All Middlewares  ============================
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(helmet());
app.use(morgan("dev"));

// =========================== API ==========================

app.get("/", (req, res) => {
  res.send("Server is running....");
});

// 404 handler – forward to global error handler
app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

// Error Handler
app.use(errorHandler);

export default app;
