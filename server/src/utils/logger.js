import pino from "pino";

const level =
  process.env.LOG_LEVEL ||
  (process.env.NODE_ENV === "test" ? "silent" : "info");

export const logger = pino({
  level,
  base: {
    service: "journal-management-system-api",
    env: process.env.NODE_ENV || "development",
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie",
      'res.headers["set-cookie"]',
      "req.body.password",
      "req.body.oldPassword",
      "req.body.newPassword",
      "req.body.confirmPassword",
      "req.body.captchaToken",
      "req.body.refreshToken",
      "password",
      "newPassword",
      "oldPassword",
      "token",
      "refreshToken",
      "accessToken",
      "captchaToken",
      "*.password",
      "*.token",
      "*.refreshToken",
      "*.accessToken",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
