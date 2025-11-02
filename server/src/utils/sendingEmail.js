import nodemailer from "nodemailer";

const sendingEmail = async (options = {}) => {
  if (!options.email) throw new Error("Recipient email is required");

  const port = Number(process.env.MAILTRAP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port,
    secure: port === 465 || process.env.NODE_ENV === "production",
    auth: {
      user: process.env.MAILTRAP_USERNAME || process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });

  // Build a frontend URL (not an API URL) so users land on a reset form
  const frontend = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
  const path = options.route || "reset-password";
  const token = options.token || "";
  const uid = options.userId ? `&uid=${encodeURIComponent(options.userId)}` : "";
  const url = `${frontend}/${path}?token=${encodeURIComponent(token)}${uid}`;

  try {
    const info = await transporter.sendMail({
      from: process.env.MAILTRAP_FROM,
      to: options.email,
      subject: options.subject || "",
      text: `Please open the following link to reset your password: ${url}`,
    });
    return info;
  } catch (err) {
    // throw a clear error for the caller
    throw new Error(`Failed to send email: ${err.message}`);
  }
};

export default sendingEmail;

// const options = {
//   email,
//   subject,
//   route,
//   token,
//   userId,
// };
