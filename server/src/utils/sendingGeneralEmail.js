import { isEmailDeliveryEnabled, sendEmail } from "./emailClient.js";

const sendingGeneralEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");
  if (!isEmailDeliveryEnabled()) {
    return { skipped: true, email: options.email, subject: options.subject };
  }

  return sendEmail({
    to: options.email,
    subject: options.subject,
    html: options.htmlContent,
  });
};

export default sendingGeneralEmail;
