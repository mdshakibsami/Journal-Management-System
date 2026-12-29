import nodemailer from "nodemailer";

let transporter = null;

/**
 * Whether real SMTP delivery is enabled and sufficiently configured.
 * @returns {boolean}
 */
export const isEmailDeliveryEnabled = () =>
  process.env.ENABLE_EMAIL_DELIVERY === "true" &&
  Boolean(
    process.env.EMAIL_HOST &&
      process.env.EMAIL_USER &&
      process.env.EMAIL_PASS,
  );

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      connectionTimeout: 10000,
      socketTimeout: 10000,
    });
  }
  return transporter;
};

/**
 * Send an email when delivery is enabled, otherwise return a skipped result.
 * @param {{to: string, subject: string, html?: string, text?: string}} message
 * @returns {Promise<object>}
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  if (!isEmailDeliveryEnabled()) {
    return { skipped: true, email: to, subject };
  }

  return getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    html,
    text,
  });
};

/**
 * Verify SMTP connectivity when delivery is configured.
 * @returns {Promise<{ok: boolean, skipped?: boolean, error?: Error}>}
 */
export const verifyEmailTransport = async () => {
  if (!isEmailDeliveryEnabled()) {
    return { ok: true, skipped: true };
  }

  try {
    await getTransporter().verify();
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
};
