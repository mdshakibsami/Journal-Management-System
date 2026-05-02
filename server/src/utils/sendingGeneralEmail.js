import nodemailer from "nodemailer";

const sendingGeneralEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");

  // Gmail SMTP configuration with timeout
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465, // true for 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 5000,  // 5 seconds to connect
    socketTimeout: 5000,      // 5 seconds for socket operations
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER, // Use authenticated email as FROM
      to: options.email,
      subject: options.subject,
      html: options.htmlContent,
    });
    if (info) console.log("Email sent successfully:", info.messageId);
  } catch (err) {
    throw new Error(`Failed to send email: ${err.message}`);
  }
};

export default sendingGeneralEmail;
