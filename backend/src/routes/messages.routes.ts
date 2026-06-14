import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ContactMessage } from '../models';
import { authenticateToken, requireRole, ADMIN_ROLES } from '../middleware/auth.middleware';
import { ApiResponse } from '../types';
import { sendEmail } from '../config/mail';

const router = Router();

// POST /api/messages — submit from website contact form (no auth needed)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      res.status(400).json({ success: false, error: 'Name, email, and message are required' } as ApiResponse);
      return;
    }

    const msg = await ContactMessage.create({
      id: uuidv4(), name, email, phone: phone || '',
      subject: subject || 'General Inquiry', message, read: false, replied: false,
    });

    // Send auto-acknowledgment to guest
    await sendEmail({
      to: email,
      subject: `Re: ${subject || 'Your Inquiry'} — Nguzo Camp Hotel`,
      html: `
        <div style="font-family: sans-serif; max-width:600px; margin:0 auto;">
          <h2 style="color:#C5A84A;">Nguzo Camp Hotel & Resort</h2>
          <p>Dear ${name},</p>
          <p>Thank you for contacting us. We have received your message and our team will reply within 24 hours.</p>
          <blockquote style="border-left:4px solid #C5A84A; padding:10px; color:#666;">${message}</blockquote>
          <p>Warm regards,<br><strong>Nguzo Camp Guest Services</strong></p>
        </div>
      `,
    });

    res.status(201).json({ success: true, data: msg, message: 'Message received. Acknowledgment sent to your email.' } as ApiResponse);
  } catch (error) {
    console.error('Message create error:', error);
    res.status(500).json({ success: false, error: 'Failed to send message' } as ApiResponse);
  }
});

// ── Authenticated routes below ──
router.use(authenticateToken);

// GET /api/messages
router.get('/', requireRole(...ADMIN_ROLES, 'manager'), async (req: Request, res: Response) => {
  try {
    const { read, replied } = req.query;
    const where: Record<string, unknown> = {};
    if (read !== undefined) where.read = read === 'true';
    if (replied !== undefined) where.replied = replied === 'true';
    const messages = await ContactMessage.findAll({ where, order: [['created_at', 'DESC']] });
    res.json({ success: true, data: messages } as ApiResponse);
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch messages' } as ApiResponse);
  }
});

// PUT /api/messages/:id/read
router.put('/:id/read', requireRole(...ADMIN_ROLES, 'manager'), async (req: Request, res: Response) => {
  try {
    const msg = await ContactMessage.findByPk(req.params.id);
    if (!msg) { res.status(404).json({ success: false, error: 'Message not found' } as ApiResponse); return; }
    await msg.update({ read: true });
    res.json({ success: true, data: msg } as ApiResponse);
  } catch {
    res.status(500).json({ success: false, error: 'Failed to mark as read' } as ApiResponse);
  }
});

// POST /api/messages/:id/reply — reply via Gmail SMTP
router.post('/:id/reply', requireRole(...ADMIN_ROLES, 'manager'), async (req: Request, res: Response) => {
  try {
    const { reply_text } = req.body;
    if (!reply_text) { res.status(400).json({ success: false, error: 'Reply text is required' } as ApiResponse); return; }

    const msg = await ContactMessage.findByPk(req.params.id);
    if (!msg) { res.status(404).json({ success: false, error: 'Message not found' } as ApiResponse); return; }

    // Send reply email via Gmail SMTP
    const sent = await sendEmail({
      to: msg.email,
      subject: `Re: ${msg.subject} — Nguzo Camp Hotel`,
      html: `
        <div style="font-family:sans-serif; max-width:600px; margin:0 auto;">
          <div style="background:#080D14; padding:30px; text-align:center;">
            <h1 style="color:#C5A84A; letter-spacing:4px;">NGUZO CAMP</h1>
          </div>
          <div style="padding:30px;">
            <p>Dear ${msg.name},</p>
            <p>Thank you for reaching out to Nguzo Camp Hotel & Resort. Here is our response:</p>
            <div style="background:#f0ead6; border-left:4px solid #C5A84A; padding:15px; margin:15px 0;">
              <p style="color:#666; font-style:italic;">Your original message:<br>"${msg.message}"</p>
            </div>
            <p>${reply_text.replace(/\n/g, '<br>')}</p>
            <p>If you have any further questions, please don't hesitate to contact us.</p>
            <p>Warm regards,<br><strong>Nguzo Camp Guest Services Team</strong></p>
          </div>
          <div style="background:#0A0F1A; color:#6B6555; text-align:center; padding:20px; font-size:12px;">
            <p>info@nguzolodge.co.tz | +255 22 123 4567</p>
          </div>
        </div>
      `,
    });

    if (!sent) {
      res.status(500).json({ success: false, error: 'Failed to send email. Check Gmail SMTP settings.' } as ApiResponse);
      return;
    }

    await msg.update({ replied: true, reply_text, read: true });
    res.json({ success: true, data: msg, message: `Reply sent to ${msg.email}` } as ApiResponse);
  } catch (error) {
    console.error('Reply error:', error);
    res.status(500).json({ success: false, error: 'Failed to send reply' } as ApiResponse);
  }
});

// DELETE /api/messages/:id
router.delete('/:id', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    await ContactMessage.destroy({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Message deleted' } as ApiResponse);
  } catch {
    res.status(500).json({ success: false, error: 'Failed to delete message' } as ApiResponse);
  }
});

export default router;
