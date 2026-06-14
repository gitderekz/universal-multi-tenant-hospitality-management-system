import PDFDocument from 'pdfkit';
import { PassThrough } from 'stream';

interface ReceiptData {
  reference: string;
  type: 'booking' | 'supermarket' | 'restaurant' | 'conference' | 'recreation' | 'invoice';
  hotel_name?: string;
  guest_name?: string;
  date: string;
  items: { name: string; qty?: number; price: number }[];
  subtotal: number;
  tax?: number;
  total: number;
  payment_method?: string;
  notes?: string;
  currency_symbol?: string;
}

export const generateReceiptPDF = (data: ReceiptData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A5', margin: 40 });
    const chunks: Buffer[] = [];
    const sym = data.currency_symbol || '$';

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // ── Header ──
    doc.fillColor('#C5A84A').fontSize(24).font('Helvetica-Bold')
      .text('NGUZO CAMP', { align: 'center' });
    doc.fillColor('#666').fontSize(10).font('Helvetica')
      .text(data.hotel_name || 'Nguzo Camp Hotel & Resort', { align: 'center' })
      .text('Plot 1, Ocean Road, Dar es Salaam', { align: 'center' })
      .text('Tel: +255 22 123 4567 | info@nguzolodge.co.tz', { align: 'center' });

    doc.moveDown(0.5);
    doc.strokeColor('#C5A84A').lineWidth(1.5)
      .moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke();
    doc.moveDown(0.5);

    // ── Receipt type & reference ──
    doc.fillColor('#000').fontSize(14).font('Helvetica-Bold')
      .text(data.type.toUpperCase() + ' RECEIPT', { align: 'center' });
    doc.fillColor('#666').fontSize(10).font('Helvetica')
      .text(`Reference: ${data.reference}`, { align: 'center' })
      .text(`Date: ${data.date}`, { align: 'center' });

    doc.moveDown(0.5);
    if (data.guest_name) {
      doc.fillColor('#000').fontSize(11).font('Helvetica-Bold').text('Guest: ')
        .font('Helvetica').text(data.guest_name, { continued: false });
    }

    doc.moveDown(0.3);
    doc.strokeColor('#ddd').lineWidth(0.5)
      .moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke();
    doc.moveDown(0.3);

    // ── Items table ──
    const colX = { item: 40, qty: 260, price: 320, total: 380 };
    doc.fillColor('#333').fontSize(9).font('Helvetica-Bold')
      .text('ITEM', colX.item, doc.y)
      .text('QTY', colX.qty, doc.y - doc.currentLineHeight())
      .text('PRICE', colX.price, doc.y - doc.currentLineHeight())
      .text('TOTAL', colX.total, doc.y - doc.currentLineHeight());

    doc.strokeColor('#ddd').lineWidth(0.5)
      .moveTo(40, doc.y + 2).lineTo(doc.page.width - 40, doc.y + 2).stroke();
    doc.moveDown(0.3);

    doc.font('Helvetica').fontSize(9).fillColor('#000');
    for (const item of data.items) {
      const qty = item.qty ?? 1;
      const itemTotal = item.price * qty;
      const y = doc.y;
      doc.text(item.name, colX.item, y, { width: 210 })
        .text(String(qty), colX.qty, y)
        .text(`${sym}${item.price.toFixed(2)}`, colX.price, y)
        .text(`${sym}${itemTotal.toFixed(2)}`, colX.total, y);
      doc.moveDown(0.3);
    }

    doc.moveDown(0.3);
    doc.strokeColor('#C5A84A').lineWidth(1)
      .moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke();
    doc.moveDown(0.3);

    // ── Totals ──
    const totalsX = 300;
    const valX = doc.page.width - 40;

    doc.fillColor('#000').fontSize(10).font('Helvetica')
      .text('Subtotal:', totalsX, doc.y, { continued: true })
      .text(`${sym}${data.subtotal.toFixed(2)}`, { align: 'right', lineBreak: true });

    if (data.tax) {
      doc.text('Tax:', totalsX, doc.y, { continued: true })
        .text(`${sym}${data.tax.toFixed(2)}`, { align: 'right', lineBreak: true });
    }

    doc.font('Helvetica-Bold').fontSize(13).fillColor('#C5A84A')
      .text('TOTAL:', totalsX, doc.y + 5, { continued: true })
      .text(`${sym}${data.total.toFixed(2)}`, { align: 'right', lineBreak: true });

    if (data.payment_method) {
      doc.font('Helvetica').fontSize(9).fillColor('#666')
        .text(`Payment: ${data.payment_method.replace(/_/g, ' ')}`, totalsX, doc.y + 5, { align: 'right' });
    }

    doc.moveDown();
    doc.strokeColor('#ddd').lineWidth(0.5)
      .moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke();
    doc.moveDown(0.5);

    if (data.notes) {
      doc.fillColor('#666').fontSize(8).font('Helvetica').text(data.notes, { align: 'center' });
    }

    doc.fillColor('#666').fontSize(8)
      .text('Thank you for choosing Nguzo Camp Hotel & Resort!', { align: 'center' })
      .text('We hope to welcome you again soon.', { align: 'center' });

    doc.end();
  });
};

export const generateInvoicePDF = (data: {
  invoice_number: string;
  hotel_name: string;
  bill_to: { name: string; address?: string; email?: string };
  issue_date: string;
  due_date: string;
  items: { description: string; qty: number; unit_price: number }[];
  notes?: string;
  currency_symbol?: string;
}): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];
    const sym = data.currency_symbol || '$';

    doc.on('data', c => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fillColor('#C5A84A').fontSize(32).font('Helvetica-Bold').text('NGUZO CAMP', 50, 50);
    doc.fillColor('#666').fontSize(10).font('Helvetica')
      .text('Nguzo Camp Hotel & Resort', 50, 90)
      .text('Plot 1, Ocean Road, Dar es Salaam', 50, 105)
      .text('info@nguzolodge.co.tz | +255 22 123 4567', 50, 120);

    // Invoice label
    doc.fillColor('#000').fontSize(28).font('Helvetica-Bold')
      .text('INVOICE', 350, 50);
    doc.fillColor('#666').fontSize(10).font('Helvetica')
      .text(`Invoice #: ${data.invoice_number}`, 350, 90)
      .text(`Issue Date: ${data.issue_date}`, 350, 105)
      .text(`Due Date: ${data.due_date}`, 350, 120);

    // Bill To
    doc.rect(50, 150, doc.page.width - 100, 60).fillAndStroke('#f8f5ee', '#ddd');
    doc.fillColor('#000').fontSize(11).font('Helvetica-Bold').text('BILL TO', 60, 160);
    doc.font('Helvetica').fontSize(10)
      .text(data.bill_to.name, 60, 175)
      .text(data.bill_to.address || '', 60, 188)
      .text(data.bill_to.email || '', 60, 201);

    // Items table
    const tableY = 230;
    doc.fillColor('#C5A84A').rect(50, tableY, doc.page.width - 100, 25).fill();
    doc.fillColor('#060C14').fontSize(10).font('Helvetica-Bold')
      .text('DESCRIPTION', 60, tableY + 8)
      .text('QTY', 340, tableY + 8)
      .text('UNIT PRICE', 390, tableY + 8)
      .text('TOTAL', 480, tableY + 8);

    let rowY = tableY + 35;
    let subtotal = 0;
    for (const item of data.items) {
      const lineTotal = item.qty * item.unit_price;
      subtotal += lineTotal;
      const rowColor = data.items.indexOf(item) % 2 === 0 ? '#fff' : '#f8f5ee';
      doc.fillColor(rowColor).rect(50, rowY - 5, doc.page.width - 100, 22).fill();
      doc.fillColor('#000').font('Helvetica').fontSize(10)
        .text(item.description, 60, rowY, { width: 270 })
        .text(String(item.qty), 340, rowY)
        .text(`${sym}${item.unit_price.toFixed(2)}`, 390, rowY)
        .text(`${sym}${lineTotal.toFixed(2)}`, 480, rowY);
      rowY += 25;
    }

    // Total
    const totalY = rowY + 15;
    doc.strokeColor('#C5A84A').lineWidth(1).moveTo(350, totalY).lineTo(doc.page.width - 50, totalY).stroke();
    doc.fillColor('#000').font('Helvetica-Bold').fontSize(14)
      .text('TOTAL DUE:', 360, totalY + 8)
      .fillColor('#C5A84A').text(`${sym}${subtotal.toFixed(2)}`, 460, totalY + 8);

    if (data.notes) {
      doc.fillColor('#666').font('Helvetica').fontSize(9)
        .text('Notes: ' + data.notes, 50, totalY + 50);
    }

    doc.end();
  });
};
