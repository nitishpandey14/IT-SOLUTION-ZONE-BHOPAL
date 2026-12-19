const nodemailer = require('nodemailer');

function isMailerConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}

async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (!isMailerConfigured()) {
    return { sent: false, configured: false };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from = process.env.SMTP_FROM || `"IT SOLUTION ZONE BHOPAL" <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to,
    subject: 'Password Reset Request - IT SOLUTION ZONE BHOPAL Admin',
    text: `Hello ${name || 'Administrator'},\n\nYou requested a password reset for your IT SOLUTION ZONE BHOPAL admin portal.\nOpen the link below within 15 minutes to set a new password:\n\n${resetUrl}\n\nIf you did not request this change, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
        <h2 style="color: #0c2340;">IT SOLUTION ZONE BHOPAL</h2>
        <p>Hello ${name || 'Administrator'},</p>
        <p>We received a request to reset the password for your Admin Portal account.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background:#0c2340;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">
            Reset Admin Password
          </a>
        </p>
        <p style="font-size: 13px; color: #475569;">This link expires in 15 minutes. If you did not initiate this request, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { sent: true, configured: true };
}

module.exports = {
  isMailerConfigured,
  sendPasswordResetEmail,
};
