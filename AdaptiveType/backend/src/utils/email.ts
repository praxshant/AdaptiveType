import nodemailer from 'nodemailer';
import { logger } from './logger';
import { config } from '../config';

// Create a test account if in development
let transporter: nodemailer.Transporter;

if (process.env.NODE_ENV === 'production') {
  // Production email configuration (using SMTP)
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
} else {
  // Development email configuration (using ethereal.email)
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: 'maddison53@ethereal.email', // Test account
      pass: 'jn7jnAPss4f63QBp6D',
    },
  });
}

interface SendEmailOptions {
  to: string;
  subject: string;
  text?: string;
  html: string;
}

export async function sendEmail({ to, subject, text, html }: SendEmailOptions) {
  try {
    // In development, log the email instead of sending it
    if (process.env.NODE_ENV === 'test') {
      logger.info('Email not sent in test environment', { to, subject, text });
      return { previewUrl: 'Test mode - no email sent' };
    }

    // Send mail with defined transport object
    const info = await transporter.sendMail({
      from: `"AdaptiveType" <noreply@adaptivetype.com>`,
      to,
      subject,
      text: text || stripHtml(html),
      html,
    });

    // Log the preview URL in development
    if (process.env.NODE_ENV !== 'production') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      logger.info('Preview URL: %s', previewUrl);
      return { previewUrl };
    }

    return { messageId: info.messageId };
  } catch (error) {
    logger.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
}

// Helper function to strip HTML tags for plain text version
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>?/gm, '');
}

// Test email sending
if (require.main === module) {
  (async () => {
    try {
      const result = await sendEmail({
        to: 'test@example.com',
        subject: 'Test Email',
        html: '<h1>Hello World</h1><p>This is a test email from AdaptiveType</p>',
      });
      console.log('Email sent:', result);
    } catch (error) {
      console.error('Error:', error);
    }
  })();
}
