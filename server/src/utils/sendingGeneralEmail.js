import nodemailer from "nodemailer";

const sendingGeneralEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");

  const transporter = nodemailer.createTransport({
    service: process.env.Email_SERVICE,
    host: process.env.Email_HOST,
    port: process.env.Email_PORT,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.Email_FROM,
      to: options.email,
      subject: options.subject,
      html: options.htmlContent,
    });
    if (info) console.log("Email sent successfully .....");
  } catch (err) {
    throw new Error(`Failed to send email: ${err.message}`);
  }
};

export default sendingGeneralEmail;
