import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { generateReceiptPDF, generateInvoicePDF } from '../services/pdf.service';

const router = Router();
router.use(authenticateToken);

// POST /api/pdf/receipt — generate receipt PDF and return as download
router.post('/receipt', async (req: Request, res: Response) => {
  try {
    const data = {
      ...req.body,
      currency_symbol: req.body.currency_symbol || '$',
    };

    const pdfBuffer = await generateReceiptPDF(data);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${data.reference || 'download'}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF receipt error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate PDF receipt' });
  }
});

// POST /api/pdf/invoice — generate invoice PDF
router.post('/invoice', async (req: Request, res: Response) => {
  try {
    const pdfBuffer = await generateInvoicePDF(req.body);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${req.body.invoice_number || 'INV'}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF invoice error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate PDF invoice' });
  }
});

// GET /api/pdf/booking/:id — generate booking confirmation PDF
router.get('/booking/:id', async (req: Request, res: Response) => {
  try {
    // In production: fetch booking from DB
    const mockData = {
      reference: `BK-${req.params.id}`,
      type: 'booking' as const,
      guest_name: 'Guest Name',
      date: new Date().toLocaleDateString(),
      items: [{ name: 'Room Accommodation', price: 150 }],
      subtotal: 150,
      total: 150,
      payment_method: 'card',
    };
    const pdfBuffer = await generateReceiptPDF(mockData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="booking-${req.params.id}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to generate booking PDF' });
  }
});

// POST /api/pdf/bulk — generate bulk PDF (multiple receipts)
router.post('/bulk', async (req: Request, res: Response) => {
  try {
    const { receipts } = req.body;
    if (!Array.isArray(receipts) || receipts.length === 0) {
      res.status(400).json({ success: false, error: 'receipts array is required' });
      return;
    }
    // Generate first receipt as example (in production, merge PDFs)
    const pdfBuffer = await generateReceiptPDF(receipts[0]);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="receipts-bulk.pdf"');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to generate bulk PDF' });
  }
});

export default router;
