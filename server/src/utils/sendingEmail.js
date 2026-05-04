import nodemailer from "nodemailer";

export const verifyEmailTemplate = ({ appName, userEmail, verifyUrl }) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Email Verification</title>
</head>
<body style="margin:0; padding:0; background-color:#f3f4f6; font-family:Arial, Helvetica, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="600" cellpadding="0" cellspacing="0"
          style="background:#ffffff; border-radius:8px; box-shadow:0 6px 16px rgba(0,0,0,0.08); overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:#4f46e5; padding:24px; text-align:center;">
              <h1 style="margin:0; color:#ffffff; font-size:24px;">
                ${appName}
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px; color:#111827;">
              <h2 style="margin-top:0;">Welcome 🎉</h2>

              <p style="font-size:16px; line-height:1.6;">
                Thanks for registering with <strong>${appName}</strong>.
                Please confirm your email address to activate your account.
              </p>

              <!-- CTA Button -->
              <div style="text-align:center; margin:32px 0;">
                <a href="${verifyUrl}"
                  style="
                    background:#4f46e5;
                    color:#ffffff;
                    text-decoration:none;
                    padding:14px 32px;
                    font-size:16px;
                    border-radius:6px;
                    display:inline-block;
                  ">
                  Verify Email
                </a>
              </div>

              <p style="font-size:14px; color:#6b7280;">
                Or copy and paste this link into your browser:
              </p>

              <p style="font-size:14px; word-break:break-all;">
                <a href="${verifyUrl}" style="color:#4f46e5;">
                  ${verifyUrl}
                </a>
              </p>

              <p style="font-size:14px; color:#6b7280; margin-top:24px;">
                If you didn’t create this account, you can safely ignore this email.
              </p>

              <p style="margin-top:32px;">
                Regards,<br />
                <strong>${appName} Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb; text-align:center; padding:16px; font-size:12px; color:#9ca3af;">
              This email was sent to ${userEmail}
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
};

const sendingEmail = async (options) => {
  if (!options.email) throw new Error("Recipient email is required");

  console.log("EMAIL_HOST", process.env.EMAIL_HOST);
  console.log("EMAIL_PORT", process.env.EMAIL_PORT);
  console.log("EMAIL_USER", process.env.EMAIL_USER);
  console.log("BASE_URL", process.env.BASE_URL);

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

  // console.log("MAILTRAP_HOST",process.env.MAILTRAP_HOST)
  // console.log("MAILTRAP_PORT",process.env.MAILTRAP_PORT)
  // console.log("MAILTRAP_PASSWORD",process.env.MAILTRAP_PASSWORD)
  // console.log("MAILTRAP_USERNAME",process.env.MAILTRAP_USERNAME)
  // console.log("BASE_URL",process.env.BASE_URL)

  // const transporter = nodemailer.createTransport({
  //   host: process.env.MAILTRAP_HOST,
  //   port: Number(process.env.MAILTRAP_PORT),
  //   auth: {
  //     user: process.env.MAILTRAP_USERNAME,
  //     pass: process.env.MAILTRAP_PASSWORD,
  //   },
  //   secure: false, // IMPORTANT for Mailtrap
  // });

  console.log(process.env.BASE_URL);
  const verifyUrl = `${process.env.BASE_URL}/api/v1/auth/${options.route}/${options.token}`;
  console.log("Verify URL ==> ", verifyUrl);

  try {
    console.log("📧 Attempting to send email to:", options.email);
    console.log("🔧 Transporter config:", {
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      user: process.env.EMAIL_USER,
      hasPassword: !!process.env.EMAIL_PASS,
    });
    
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER, // Use authenticated email as FROM
      to: options.email,
      subject: options.subject,
      html: verifyEmailTemplate({
        appName: "Journal of Nazrul University",
        userEmail: options.email,
        verifyUrl,
      }),
    });
    console.log("✅ Email sent successfully:", info.messageId);
    return info;
  } catch (err) {
    console.error("❌ Error sending email:");
    console.error("   Code:", err.code);
    console.error("   Command:", err.command);
    console.error("   Message:", err.message);
    console.error("   Response:", err.response);
    console.error("   Full error:", err);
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

export const verifySmtp = async () => {
  const transporter = nodemailer.createTransport({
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

  try {
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: { message: err.message, code: err.code } };
  }
};
