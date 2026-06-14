import { Router, Request, Response } from 'express';
import { authenticateToken, ADMIN_ROLES, requireRole } from '../middleware/auth.middleware';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';

// Import all route modules
import authRoutes from './auth.routes';
import roomsRoutes from './rooms.routes';
import ordersRoutes from './orders.routes';
import messagesRoutes from './messages.routes';
import pdfRoutes from './pdf.routes';
import pushRoutes from './push.routes';
import barcodeRoutes from './barcode.routes';

// Import models for inline routes
import {
  User, Guest, Booking, RestaurantTable, MenuItem,
  Transaction, InventoryItem, PurchaseOrder, LaundryItem,
  RecreationSession, ConferenceHall, ConferenceBooking,
  StadiumVenue, StadiumEvent, TourPackage, TourBooking,
  SupermarketProduct, Notification, LostFoundItem, Shift,
  GuestFeedback, StaffAnnouncement, CorporateAccount, AuditLog,
  Setting, ItemCategory, UnitOfMeasure, Supplier, Department,
  ClientBooking,
} from '../models';
import { ApiResponse } from '../types';
import { broadcastToRoom, broadcastToRoles, WS_EVENTS } from '../websocket/ws.server';
import { sendEmail } from '../config/mail';

const router = Router();

// ── Named route modules ──────────────────────────────────────────────────────
router.use('/auth', authRoutes);
router.use('/rooms', roomsRoutes);
router.use('/orders', ordersRoutes);
router.use('/messages', messagesRoutes);
router.use('/pdf', pdfRoutes);
router.use('/push', pushRoutes);
router.use('/barcode', barcodeRoutes);

// ── Generic CRUD factory ─────────────────────────────────────────────────────
// Creates standard GET/POST/PUT/DELETE endpoints for a model
const crudRoutes = (model: any, modelName: string, protectedRoles?: string[]) => {
  const r = Router();
  r.use(authenticateToken);

  r.get('/', async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '100', search, status, type, date } = req.query as Record<string, string>;
      const where: Record<string, unknown> = {};
      if (status) where.status = status;
      if (type) where.type = type;
      const items = await model.findAll({ where, order: [['created_at', 'DESC']], limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit) });
      const total = await model.count({ where });
      res.json({ success: true, data: items, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } } as ApiResponse);
    } catch (error) { res.status(500).json({ success: false, error: `Failed to fetch ${modelName}` } as ApiResponse); }
  });

  r.get('/:id', async (req: Request, res: Response) => {
    try {
      const item = await model.findByPk(req.params.id);
      if (!item) { res.status(404).json({ success: false, error: `${modelName} not found` } as ApiResponse); return; }
      res.json({ success: true, data: item } as ApiResponse);
    } catch { res.status(500).json({ success: false, error: `Failed to fetch ${modelName}` } as ApiResponse); }
  });

  r.post('/', async (req: Request, res: Response) => {
    try {
      const item = await model.create({ id: uuidv4(), ...req.body });
      res.status(201).json({ success: true, data: item, message: `${modelName} created` } as ApiResponse);
    } catch (error) { res.status(500).json({ success: false, error: `Failed to create ${modelName}` } as ApiResponse); }
  });

  r.put('/:id', async (req: Request, res: Response) => {
    try {
      const item = await model.findByPk(req.params.id);
      if (!item) { res.status(404).json({ success: false, error: `${modelName} not found` } as ApiResponse); return; }
      await item.update(req.body);
      res.json({ success: true, data: item, message: `${modelName} updated` } as ApiResponse);
    } catch { res.status(500).json({ success: false, error: `Failed to update ${modelName}` } as ApiResponse); }
  });

  r.delete('/:id', async (req: Request, res: Response) => {
    try {
      const item = await model.findByPk(req.params.id);
      if (!item) { res.status(404).json({ success: false, error: `${modelName} not found` } as ApiResponse); return; }
      await item.destroy();
      res.json({ success: true, message: `${modelName} deleted` } as ApiResponse);
    } catch { res.status(500).json({ success: false, error: `Failed to delete ${modelName}` } as ApiResponse); }
  });

  return r;
};

// ── CRUD routes for all models ───────────────────────────────────────────────
router.use('/guests', crudRoutes(Guest, 'Guest'));
router.use('/bookings', crudRoutes(Booking, 'Booking'));
router.use('/tables', crudRoutes(RestaurantTable, 'Table'));
router.use('/menu', crudRoutes(MenuItem, 'Menu Item'));
router.use('/transactions', crudRoutes(Transaction, 'Transaction'));
router.use('/inventory', crudRoutes(InventoryItem, 'Inventory Item'));
router.use('/procurement', crudRoutes(PurchaseOrder, 'Purchase Order'));
router.use('/laundry', crudRoutes(LaundryItem, 'Laundry Item'));
router.use('/recreation', crudRoutes(RecreationSession, 'Recreation Session'));
router.use('/conference/halls', crudRoutes(ConferenceHall, 'Conference Hall'));
router.use('/conference/bookings', crudRoutes(ConferenceBooking, 'Conference Booking'));
router.use('/stadium/venues', crudRoutes(StadiumVenue, 'Stadium Venue'));
router.use('/stadium/events', crudRoutes(StadiumEvent, 'Stadium Event'));
router.use('/tours/packages', crudRoutes(TourPackage, 'Tour Package'));
router.use('/tours/bookings', crudRoutes(TourBooking, 'Tour Booking'));
router.use('/supermarket', crudRoutes(SupermarketProduct, 'Supermarket Product'));
router.use('/notifications', crudRoutes(Notification, 'Notification'));
router.use('/lost-found', crudRoutes(LostFoundItem, 'Lost & Found Item'));
router.use('/shifts', crudRoutes(Shift, 'Shift'));
router.use('/feedback', crudRoutes(GuestFeedback, 'Guest Feedback'));
router.use('/announcements', crudRoutes(StaffAnnouncement, 'Staff Announcement'));
router.use('/corporate', crudRoutes(CorporateAccount, 'Corporate Account'));
router.use('/client-bookings', crudRoutes(ClientBooking, 'Client Booking'));

// Master data
router.use('/categories', crudRoutes(ItemCategory, 'Category'));
router.use('/units', crudRoutes(UnitOfMeasure, 'Unit'));
router.use('/suppliers', crudRoutes(Supplier, 'Supplier'));
router.use('/departments', crudRoutes(Department, 'Department'));

// ── Users routes (with password hashing) ─────────────────────────────────────
const usersRouter = Router();
usersRouter.use(authenticateToken);

usersRouter.get('/', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  const users = await User.findAll({ attributes: { exclude: ['password'] }, order: [['created_at', 'DESC']] });
  res.json({ success: true, data: users } as ApiResponse);
});

usersRouter.post('/', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const { password, ...rest } = req.body;
    const hashed = await bcrypt.hash(password || 'NguzoCamp2026!', 12);
    const user = await User.create({ id: uuidv4(), ...rest, password: hashed });
    const { password: _, ...userJson } = user.toJSON() as any;
    res.status(201).json({ success: true, data: userJson } as ApiResponse);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message } as ApiResponse);
  }
});

usersRouter.put('/:id', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) { res.status(404).json({ success: false, error: 'User not found' } as ApiResponse); return; }
    const { password, ...rest } = req.body;
    const updates: Record<string, unknown> = rest;
    if (password) updates.password = await bcrypt.hash(password, 12);
    await user.update(updates);
    res.json({ success: true, message: 'User updated' } as ApiResponse);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message } as ApiResponse);
  }
});

usersRouter.delete('/:id', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  await User.destroy({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' } as ApiResponse);
});

router.use('/users', usersRouter);

// ── Audit Logs (read-only) ────────────────────────────────────────────────────
router.get('/audit', authenticateToken, requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '100', user_id, action, module, date_from, date_to } = req.query as Record<string, string>;
    const where: Record<string, unknown> = {};
    if (user_id) where.user_id = user_id;
    if (action) where.action = action;
    if (module) where.module = module;
    if (date_from || date_to) {
      where.created_at = {};
      if (date_from) (where.created_at as any)[Op.gte] = new Date(date_from);
      if (date_to) (where.created_at as any)[Op.lte] = new Date(date_to + 'T23:59:59');
    }
    const total = await AuditLog.count({ where });
    const logs = await AuditLog.findAll({ where, order: [['created_at', 'DESC']], limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit) });
    res.json({ success: true, data: logs, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } } as ApiResponse);
  } catch { res.status(500).json({ success: false, error: 'Failed to fetch audit logs' } as ApiResponse); }
});

// ── Settings ──────────────────────────────────────────────────────────────────
router.get('/settings', authenticateToken, async (req: Request, res: Response) => {
  const settings = await Setting.findAll();
  const obj: Record<string, string> = {};
  settings.forEach(s => { obj[s.key] = s.value; });
  res.json({ success: true, data: obj } as ApiResponse);
});

router.put('/settings', authenticateToken, requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const updates = req.body as Record<string, string>;
    for (const [key, value] of Object.entries(updates)) {
      await Setting.upsert({ id: uuidv4(), key, value: String(value), group: 'general' });
    }
    res.json({ success: true, message: 'Settings saved' } as ApiResponse);
  } catch { res.status(500).json({ success: false, error: 'Failed to save settings' } as ApiResponse); }
});

// ── Reports ───────────────────────────────────────────────────────────────────
router.get('/reports/revenue', authenticateToken, requireRole(...ADMIN_ROLES, 'accountant'), async (req: Request, res: Response) => {
  try {
    const { date_from, date_to } = req.query as Record<string, string>;
    const where: Record<string, unknown> = { type: 'income' };
    if (date_from || date_to) {
      where.created_at = {};
      if (date_from) (where.created_at as any)[Op.gte] = date_from;
      if (date_to) (where.created_at as any)[Op.lte] = date_to;
    }
    const transactions = await Transaction.findAll({ where });
    const totalRevenue = transactions.reduce((s: number, t) => s + parseFloat(String(t.amount)), 0);
    const byCategory: Record<string, number> = {};
    transactions.forEach(t => {
      byCategory[t.category] = (byCategory[t.category] || 0) + parseFloat(String(t.amount));
    });
    res.json({ success: true, data: { totalRevenue, byCategory, count: transactions.length } } as ApiResponse);
  } catch { res.status(500).json({ success: false, error: 'Report failed' } as ApiResponse); }
});

router.get('/reports/occupancy', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { Room: RoomModel } = await import('../models');
    const rooms = await RoomModel.findAll();
    const occupied = rooms.filter((r: any) => r.status === 'occupied').length;
    const rate = rooms.length > 0 ? (occupied / rooms.length) * 100 : 0;
    res.json({ success: true, data: { total: rooms.length, occupied, rate: rate.toFixed(1) + '%' } } as ApiResponse);
  } catch { res.status(500).json({ success: false, error: 'Report failed' } as ApiResponse); }
});

// ── Health check ──────────────────────────────────────────────────────────────
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      service: 'Nguzo Camp Backend API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

export default router;
