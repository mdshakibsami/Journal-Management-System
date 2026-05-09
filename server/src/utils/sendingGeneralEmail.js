// import nodemailer from "nodemailer";

const sendingGeneralEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");

  // General email delivery is temporarily disabled.
  // The original SMTP transport and sendMail flow is intentionally left commented
  // so article/admin notification code can keep running without Render email delivery.
  //
  // const transporter = nodemailer.createTransport({
  //   host: process.env.EMAIL_HOST,
  //   port: Number(process.env.EMAIL_PORT) || 587,
  //   secure: Number(process.env.EMAIL_PORT) === 465,
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_PASS,
  //   },
  //   connectionTimeout: 5000,
  //   socketTimeout: 5000,
  // });
  //
  // const info = await transporter.sendMail({
  //   from: process.env.EMAIL_USER,
  //   to: options.email,
  //   subject: options.subject,
  //   html: options.htmlContent,
  // });
  // if (info) console.log("Email sent successfully:", info.messageId);

  return { skipped: true, email: options.email, subject: options.subject };
};

export default sendingGeneralEmail;
