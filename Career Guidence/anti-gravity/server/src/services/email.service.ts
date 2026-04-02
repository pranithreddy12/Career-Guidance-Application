import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

async function sendWithNodemailer(payload: EmailPayload) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user: env.FROM_EMAIL, pass: process.env.EMAIL_PASSWORD },
  });
  await transporter.sendMail({ from: env.FROM_EMAIL, ...payload });
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (!env.SENDGRID_API_KEY) {
    // Log-only in dev when no provider configured
    logger.info(`[EMAIL LOG] To: ${payload.to} | Subject: ${payload.subject}`);
    return;
  }
  try {
    await sendWithNodemailer(payload);
    logger.info(`Email sent to ${payload.to}`);
  } catch (err) {
    logger.error('Email send failed:', err);
  }
}

export async function sendWelcomeEmail(name: string, email: string) {
  return sendEmail({
    to: email,
    subject: 'Welcome to CareerAssist 🚀',
    html: `<h1>Welcome ${name}!</h1><p>Your journey to the future starts here. Complete your onboarding to get personalized career guidance.</p>`,
  });
}
