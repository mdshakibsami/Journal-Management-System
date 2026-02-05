import { ApiError } from "../utils/ApiError.js";
import { verifyCaptcha } from "../utils/verifyCaptcha.js";

export const captchaMiddleware = async (req, _res, next) => {
  const { captchaToken } = req.body;

  if (!captchaToken) {
    return next(new ApiError(400, "Captcha is required"));
  }

  const isHuman = await verifyCaptcha(captchaToken);
  console.log("Capcha Token", captchaToken);

  if (!isHuman) {
    return next(new ApiError(400, "Captcha verification failed"));
  }

  next();
};
