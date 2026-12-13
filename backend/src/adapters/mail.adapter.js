import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, text }) {
  const tx = getTransporter();
  if (!tx) {
    console.log(`[MailAdapter:Demo] To=${to} | Subject="${subject}" | Body="${text}"`);
    return { delivered: false, mode: 'demo-log' };
  }

  await tx.sendMail({
    from: process.env.SMTP_FROM || 'ipms-noreply@college.edu',
    to,
    subject,
    text,
  });
  return { delivered: true, mode: 'smtp' };
}
