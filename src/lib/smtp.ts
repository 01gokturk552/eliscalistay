import nodemailer from 'nodemailer';

const smtpConfig = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_EMAIL || 'eliscalistay@gmail.com',
    pass: process.env.SMTP_PASSWORD || 'TozpembeHislerle5860',
  },
};

export function smtpConfigured() {
  return Boolean(process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD);
}

export async function sendSmtpEmail(input: {
  to: string | string[];
  subject: string;
  body: string;
  html?: string;
}) {
  if (!smtpConfigured()) {
    throw new Error('SMTP yapılandırılmamış.');
  }

  const transporter = nodemailer.createTransport(smtpConfig);

  const mailOptions = {
    from: `"ELİS ULUSAL FORUM" <${smtpConfig.auth.user}>`,
    to: Array.isArray(input.to) ? input.to.join(', ') : input.to,
    subject: input.subject,
    text: input.body,
    html: input.html || input.body,
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
}
