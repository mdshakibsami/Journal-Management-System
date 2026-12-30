import { ApiError } from "../utils/ApiError.js";
import { verifyCaptcha } from "../utils/verifyCaptcha.js";

export const captchaMiddleware = async (req, _res, next) => {
  const { captchaToken } = req.body;

  if (!captchaToken) {
    return next(new ApiError(400, "Captcha is required"));
  }

  if (
    process.env.NODE_ENV === "test" ||
    process.env.E2E_BYPASS_CAPTCHA === "true"
  ) {
    return next();
  }

  const isHuman = await verifyCaptcha(captchaToken);

  if (!isHuman) {
    return next(new ApiError(400, "Captcha verification failed"));
  }
  
  next();
};
