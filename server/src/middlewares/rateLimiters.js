import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";
import { logger } from "../utils/logger.js";

const isTest = process.env.NODE_ENV === "test";
const isE2E = process.env.E2E_DISABLE_RATE_LIMIT === "true";

let redisClient = null;
let createRedisStore = null;

if (process.env.REDIS_URL && !isTest) {
  try {
    const [{ createClient }, { RedisStore }] = await Promise.all([
      import("redis"),
      import("rate-limit-redis"),
    ]);
    redisClient = createClient({
      url: process.env.REDIS_URL,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries) =>
          retries > 3 ? false : Math.min(retries * 200, 1000),
      },
    });
    redisClient.on("error", (err) => {
      logger.error({ err }, "Redis rate-limit client error");
    });
    await redisClient.connect();
    createRedisStore = (prefix) =>
      new RedisStore({
        prefix,
        sendCommand: (...args) => redisClient.sendCommand(args),
      });
    logger.info("Using Redis store for API rate limiting");
  } catch (err) {
    logger.warn(
      { err },
      "Redis rate-limit store unavailable; falling back to in-memory store",
    );
    if (redisClient) {
      await redisClient.disconnect().catch(() => {});
      redisClient = null;
    }
  }
}

const createLimiter = ({ name, windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit: isTest || isE2E ? 100000 : limit,
    standardHeaders: true,
    legacyHeaders: false,
    ...(createRedisStore
      ? { store: createRedisStore(`rl:${name}:`) }
      : {}),
    handler: (_req, _res, next) => next(new ApiError(429, message)),
  });

export const globalApiLimiter = createLimiter({
  name: "global",
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: "Too many API requests. Please try again later.",
});

export const loginLimiter = createLimiter({
  name: "login",
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many login attempts. Please try again later.",
});

export const registerLimiter = createLimiter({
  name: "register",
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many registration attempts. Please try again later.",
});

export const forgotPasswordLimiter = createLimiter({
  name: "forgot-password",
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many password reset requests. Please try again later.",
});
