import axios from "axios";
import { ApiError } from "./ApiError.js";

export const verifyCaptcha = async (token) => {
  try {
    const response = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: token,
        },
        timeout: 8000,
      },
    );

    return Boolean(response.data?.success);
  } catch {
    throw new ApiError(
      503,
      "Unable to verify reCAPTCHA right now. Please try again shortly.",
    );
  }
};
