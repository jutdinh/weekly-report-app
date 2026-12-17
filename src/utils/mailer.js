const nodemailer = require("nodemailer");

async function sendResetPasswordEmail(to, resetUrl) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`[DEV MAILER] Reset link cho ${to}: ${resetUrl}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: SMTP_FROM || SMTP_USER,
    to,
    subject: "[Weekly Report] Đặt lại mật khẩu",
    html: `
      <p>Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản Weekly Report.</p>
      <p>Nhấn vào liên kết sau để tạo mật khẩu mới (hiệu lực 15 phút):</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
    `,
  });
}

module.exports = { sendResetPasswordEmail };
