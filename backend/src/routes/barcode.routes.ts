import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import { SupermarketProduct, InventoryItem } from '../models';
import { validateBarcode, broadcastBarcode } from '../services/barcode.service';
import { ApiResponse } from '../types';
import { Op } from 'sequelize';

const router = Router();
router.use(authenticateToken);

// GET /api/barcode/lookup/:barcode — look up product/item by barcode
router.get('/lookup/:barcode', async (req: Request, res: Response) => {
  try {
    const { barcode } = req.params;
    const { context = 'supermarket' } = req.query;

    if (!validateBarcode(barcode)) {
      res.status(400).json({ success: false, error: 'Invalid barcode format' } as ApiResponse);
      return;
    }

    if (context === 'supermarket') {
      const product = await SupermarketProduct.findOne({ where: { barcode } });
      if (!product) {
        res.status(404).json({ success: false, error: 'Product not found', data: { barcode } } as ApiResponse);
        return;
      }
      res.json({ success: true, data: { type: 'supermarket_product', item: product } } as ApiResponse);
    } else if (context === 'inventory') {
      // Search inventory by barcode or partial name match
      const item = await InventoryItem.findOne({
        where: { [Op.or]: [{ name: { [Op.like]: `%${barcode}%` } }] }
      });
      if (!item) {
        res.status(404).json({ success: false, error: 'Inventory item not found' } as ApiResponse);
        return;
      }
      res.json({ success: true, data: { type: 'inventory_item', item } } as ApiResponse);
    } else {
      res.status(400).json({ success: false, error: 'Invalid context. Use: supermarket | inventory' } as ApiResponse);
    }
  } catch (error) {
    res.status(500).json({ success: false, error: 'Barcode lookup failed' } as ApiResponse);
  }
});

// POST /api/barcode/scan — relay a scan event to module listeners via WebSocket
router.post('/scan', async (req: Request, res: Response) => {
  try {
    const { barcode, module_id } = req.body;
    if (!barcode || !module_id) {
      res.status(400).json({ success: false, error: 'barcode and module_id are required' } as ApiResponse);
      return;
    }
    broadcastBarcode(module_id, barcode);
    res.json({ success: true, message: `Barcode ${barcode} broadcast to module ${module_id}` } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to relay scan' } as ApiResponse);
  }
});

// GET /api/barcode/generate — generate a barcode value for new products
router.get('/generate', authenticateToken, (req: Request, res: Response) => {
  const prefix = req.query.prefix || '5012345';
  const unique = Date.now().toString().slice(-6);
  const barcode = `${prefix}${unique}`.slice(0, 13).padStart(13, '0');

  // Calculate EAN-13 check digit
  const digits = barcode.slice(0, 12).split('').map(Number);
  const checksum = digits.reduce((sum, d, i) => sum + d * (i % 2 === 0 ? 1 : 3), 0);
  const checkDigit = (10 - (checksum % 10)) % 10;
  const ean13 = `${barcode.slice(0, 12)}${checkDigit}`;

  res.json({ success: true, data: { barcode: ean13, type: 'EAN-13' } } as ApiResponse);
});

// ── FRONTEND HID SCANNER INTEGRATION GUIDE ──────────────────────────────────
// This endpoint returns instructions + code snippet for using Web HID API
router.get('/hid-guide', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      description: 'USB HID Barcode Scanner Integration Guide',
      methods: [
        {
          name: 'Keyboard Emulation (Recommended — works with all USB scanners)',
          description: 'Most USB barcode scanners work in HID keyboard mode. They "type" the barcode followed by Enter.',
          code: `
// Add this to your component (e.g., Supermarket.tsx):
useEffect(() => {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout>;

  const handleKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'Enter' && buffer.length > 2) {
      onScan(buffer.trim());
      buffer = '';
      return;
    }
    if (e.key.length === 1) {
      buffer += e.key;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (buffer.length > 2) onScan(buffer.trim());
        buffer = '';
      }, 150); // Scanners complete within 100ms
    }
  };

  window.addEventListener('keydown', handleKey);
  return () => { window.removeEventListener('keydown', handleKey); clearTimeout(timer); };
}, [onScan]);
          `,
        },
        {
          name: 'Web HID API (Chrome/Edge 89+)',
          description: 'For direct HID protocol access. Requires HTTPS in production.',
          code: `
// Request HID scanner access (call on user gesture):
const connectScanner = async () => {
  if (!('hid' in navigator)) { alert('Web HID not supported in this browser'); return; }
  const devices = await (navigator as any).hid.requestDevice({ filters: [] });
  const device = devices[0];
  if (!device) return;
  await device.open();
  device.addEventListener('inputreport', (e: any) => {
    // Parse HID input report to extract keycode
    // Then call your onScan callback
  });
};
          `,
        },
      ],
    },
  });
});

export default router;
