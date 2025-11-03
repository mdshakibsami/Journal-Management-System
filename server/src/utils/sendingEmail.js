import { token } from "morgan";
import nodemailer from "nodemailer";

const sendingEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    secure: false,
    auth: {
      user: process.env.MAILTRAP_USERNAME,
      pass: process.env.MAILTRAP_PASSWORD,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.MAILTRAP_FROM,
      to: options.email,
      subject: options.subject,
      text: `http://localhost:3000/api/v1/auth/${options.route}/${options.token}`,
    });
  } catch (err) {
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
