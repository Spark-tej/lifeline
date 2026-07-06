import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

// Reusable transporter using details from .env
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE, // e.g. "gmail"
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an email
 * @param {string} to - recipient email
 * @param {string} subject - email subject
 * @param {string} html - email body (HTML)
 */
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    // Don't crash the app if email fails — just log it
    console.error("Email sending failed:", error.message);
  }
};

export default sendEmail;
