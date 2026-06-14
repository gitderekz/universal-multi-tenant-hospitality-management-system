import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Gmail SMTP transporter
// SETUP INSTRUCTIONS:
// 1. Go to https://myaccount.google.com/security
// 2. Enable 2-Factor Authentication
// 3. Go to App Passwords → Generate a 16-character app password
// 4. Add GMAIL_USER and GMAIL_APP_PASSWORD to .env

export const createMailTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

export const transporter = createMailTransporter();

export const sendEmail = async (options: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
}): Promise<boolean> => {
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'Nguzo Camp Hotel'}" <${process.env.MAIL_FROM_ADDRESS || process.env.GMAIL_USER}>`,
      to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      attachments: options.attachments,
    });
    console.log(`📧 Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('❌ Email send failed:', error);
    return false;
  }
};

// Email templates
export const emailTemplates = {
  bookingConfirmation: (data: { guest_name: string; room_number: string; check_in: string; check_out: string; amount: number; reference: string }) => `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><style>
      body { font-family: 'Segoe UI', sans-serif; background: #080D14; color: #E8E0CC; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
      .header { background: #0F1923; border-bottom: 3px solid #C5A84A; padding: 30px; text-align: center; }
      .logo { color: #C5A84A; font-size: 28px; font-weight: bold; letter-spacing: 4px; }
      .card { background: #0F1923; border: 1px solid rgba(197,168,74,0.2); padding: 30px; margin: 20px 0; border-radius: 8px; }
      .label { color: #6B6555; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
      .value { color: #E8E0CC; font-size: 16px; margin: 4px 0 16px; }
      .gold { color: #C5A84A; }
      .footer { text-align: center; color: #3A3530; font-size: 12px; padding: 20px; }
    </style></head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">NGUZO CAMP</div>
          <p style="color: #A8A090; margin: 8px 0 0;">Hotel & Resort Management</p>
        </div>
        <div class="card">
          <h2 class="gold">Booking Confirmed ✓</h2>
          <p class="label">Guest Name</p><p class="value">${data.guest_name}</p>
          <p class="label">Booking Reference</p><p class="value gold">${data.reference}</p>
          <p class="label">Room</p><p class="value">${data.room_number}</p>
          <p class="label">Check-in</p><p class="value">${data.check_in}</p>
          <p class="label">Check-out</p><p class="value">${data.check_out}</p>
          <p class="label">Total Amount</p><p class="value gold" style="font-size:24px;">$${data.amount.toLocaleString()}</p>
        </div>
        <p style="color: #A8A090; text-align: center;">Please present this confirmation at check-in. Our team looks forward to welcoming you.</p>
        <div class="footer">
          <p>Nguzo Camp Hotel & Resort | info@nguzolodge.co.tz | +255 22 123 4567</p>
        </div>
      </div>
    </body>
    </html>
  `,

  contactReply: (data: { guest_name: string; original_message: string; reply: string }) => `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><style>
      body { font-family: 'Segoe UI', sans-serif; background: #f8f5ee; color: #0A0F1A; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
      .header { background: #080D14; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
      .logo { color: #C5A84A; font-size: 24px; font-weight: bold; letter-spacing: 3px; }
      .body { background: white; padding: 30px; border: 1px solid #e0dbd0; }
      .quote { background: #f0ead6; border-left: 4px solid #C5A84A; padding: 15px; margin: 15px 0; font-style: italic; color: #6B6555; }
      .footer { background: #0A0F1A; color: #6B6555; text-align: center; padding: 20px; font-size: 12px; border-radius: 0 0 8px 8px; }
    </style></head>
    <body>
      <div class="container">
        <div class="header"><div class="logo">NGUZO CAMP</div></div>
        <div class="body">
          <p>Dear ${data.guest_name},</p>
          <p>Thank you for contacting Nguzo Camp Hotel & Resort. Here is our response to your inquiry:</p>
          <div class="quote">"${data.original_message}"</div>
          <p>${data.reply}</p>
          <p>Warm regards,<br><strong>Nguzo Camp Guest Services Team</strong></p>
        </div>
        <div class="footer">info@nguzolodge.co.tz | +255 22 123 4567</div>
      </div>
    </body>
    </html>
  `,

  lowStockAlert: (items: { name: string; quantity: number; unit: string; min_quantity: number }[]) => `
    <h2>⚠️ Low Stock Alert — Nguzo Camp</h2>
    <p>The following items are below minimum stock levels:</p>
    <table style="width:100%; border-collapse:collapse;">
      <tr style="background:#C5A84A; color:#060C14;">
        <th style="padding:8px; text-align:left;">Item</th>
        <th style="padding:8px; text-align:right;">Current</th>
        <th style="padding:8px; text-align:right;">Minimum</th>
      </tr>
      ${items.map(i => `
        <tr style="border-bottom:1px solid #ddd;">
          <td style="padding:8px;">${i.name}</td>
          <td style="padding:8px; text-align:right; color:#EF4444;">${i.quantity} ${i.unit}</td>
          <td style="padding:8px; text-align:right;">${i.min_quantity} ${i.unit}</td>
        </tr>
      `).join('')}
    </table>
    <p>Please initiate purchase orders at your earliest convenience.</p>
  `,
};
