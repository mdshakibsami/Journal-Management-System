import axios from "axios";

export const verifyCaptcha = async (token) => {
  console.log("bakej chaptha   ", process.env.RECAPTCHA_SECRET_KEY)
  const response = await axios.post(
    "https://www.google.com/recaptcha/api/siteverify",
    null,
    {
      params: {
        secret: process.env.RECAPTCHA_SECRET_KEY,
        response: token,
      },
    },
  );

  console.log(response.data.success);
  return response.data.success;
};
