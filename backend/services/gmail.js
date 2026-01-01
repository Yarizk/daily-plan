import { google } from 'googleapis';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();
const oauth2Client = new google.auth.OAuth2(
  process.env.GMAIL_CLIENT_ID,
  process.env.GMAIL_CLIENT_SECRET,
  process.env.GMAIL_REDIRECT_URI
);

// Generate authentication URL
export function getAuthUrl() {
  const scopes = [
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/userinfo.email'
  ];

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });

  console.log('🔍 Generated Auth URL:', authUrl);
  console.log('🔍 Client ID:', process.env.GMAIL_CLIENT_ID);
  console.log('🔍 Redirect URI:', process.env.GMAIL_REDIRECT_URI);

  return authUrl;
}
// Exchange authorization code for tokens
export async function getTokensFromCode(code) {
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

// Set credentials
export function setCredentials(tokens) {
  oauth2Client.setCredentials(tokens);
}

// Refresh access token
export async function refreshAccessToken(refreshToken) {
  oauth2Client.setCredentials({
    refresh_token: refreshToken
  });

  const { credentials } = await oauth2Client.refreshAccessToken();
  return credentials;
}

// Get user email from token
export async function getUserEmail(accessToken) {
  const oauth2 = google.oauth2({
    auth: oauth2Client,
    version: 'v2'
  });

  oauth2Client.setCredentials({ access_token: accessToken });

  const { data } = await oauth2.userinfo.get();
  return data.email;
}

// Send email using Gmail API
export async function sendEmail(tokens, to, subject, htmlContent) {
  try {
    // Set credentials
    oauth2Client.setCredentials(tokens);

    // Create transporter
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.GMAIL_USER,
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
        refreshToken: tokens.refresh_token,
        accessToken: tokens.access_token
      }
    });

    // Send email
    const info = await transporter.sendMail({
      from: `DayFlow <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html: htmlContent
    });

    console.log('✅ Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw error;
  }
}

// Send reminder email
export async function sendReminderEmail(tokens, userEmail, reminder, date) {
  const subject = `🔔 Reminder: ${reminder.text}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'DM Sans', Arial, sans-serif; line-height: 1.6; color: #2B2B2B; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4A7C7E, #5A8C8E); color: white; padding: 30px; border-radius: 10px 10px 0 0; }
        .content { background: #FAFAF8; padding: 30px; border-radius: 0 0 10px 10px; }
        .reminder-box { background: white; border-left: 4px solid #FF7F50; padding: 20px; margin: 20px 0; border-radius: 5px; }
        .time { color: #FF7F50; font-weight: bold; font-size: 18px; }
        .footer { text-align: center; color: #6B6B6B; font-size: 12px; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">📅 DayFlow Reminder</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">${date}</p>
        </div>
        <div class="content">
          <div class="reminder-box">
            ${reminder.time ? `<div class="time">⏰ ${formatTime(reminder.time)}</div>` : '<div class="time">📌 All Day</div>'}
            <h2 style="margin: 15px 0;">${reminder.text}</h2>
          </div>
          <p>This is an automated reminder from your DayFlow calendar.</p>
          <p style="color: #6B6B6B; font-size: 14px;">Have a productive day! ✨</p>
        </div>
        <div class="footer">
          <p>Sent by DayFlow - Your days, captured and planned</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail(tokens, userEmail, subject, htmlContent);
}

function formatTime(time) {
  if (!time) return 'All day';
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

export default {
  getAuthUrl,
  getTokensFromCode,
  setCredentials,
  refreshAccessToken,
  getUserEmail,
  sendEmail,
  sendReminderEmail
};
