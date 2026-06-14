import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import { Room } from '../models';
import { authenticateToken, requireRole, ADMIN_ROLES, RECEPTION_ROLES } from '../middleware/auth.middleware';
import { ApiResponse } from '../types';
import { broadcastToRoom, WS_EVENTS } from '../websocket/ws.server';

const router = Router();
router.use(authenticateToken);

// GET /api/rooms — list all rooms with optional filters
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, type, floor, search } = req.query;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (floor) where.floor = floor;
    if (search) {
      where.number = { [Op.like]: `%${search}%` };
    }
    const rooms = await Room.findAll({ where, order: [['floor', 'ASC'], ['number', 'ASC']] });
    res.json({ success: true, data: rooms } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch rooms' } as ApiResponse);
  }
});

// GET /api/rooms/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) { res.status(404).json({ success: false, error: 'Room not found' } as ApiResponse); return; }
    res.json({ success: true, data: room } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch room' } as ApiResponse);
  }
});

// POST /api/rooms — create room
router.post('/', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const room = await Room.create({ id: uuidv4(), ...req.body, hotel_id: req.user!.hotel_id });
    broadcastToRoom('rooms', { type: WS_EVENTS.ROOM_STATUS_CHANGED, payload: room });
    res.status(201).json({ success: true, data: room, message: 'Room created' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create room' } as ApiResponse);
  }
});

// PUT /api/rooms/:id — update room
router.put('/:id', requireRole(...RECEPTION_ROLES), async (req: Request, res: Response) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) { res.status(404).json({ success: false, error: 'Room not found' } as ApiResponse); return; }
    await room.update(req.body);
    broadcastToRoom('rooms', { type: WS_EVENTS.ROOM_STATUS_CHANGED, payload: room });
    broadcastToRoom('reception', { type: WS_EVENTS.ROOM_STATUS_CHANGED, payload: room });
    res.json({ success: true, data: room, message: 'Room updated' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update room' } as ApiResponse);
  }
});

// DELETE /api/rooms/:id — soft delete
router.delete('/:id', requireRole(...ADMIN_ROLES), async (req: Request, res: Response) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) { res.status(404).json({ success: false, error: 'Room not found' } as ApiResponse); return; }
    await room.destroy();
    res.json({ success: true, message: 'Room deleted' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete room' } as ApiResponse);
  }
});

// GET /api/rooms/available — get available rooms by date range
router.get('/search/available', async (req: Request, res: Response) => {
  try {
    const { check_in, check_out, type, capacity } = req.query;
    const where: Record<string, unknown> = { status: 'vacant' };
    if (type) where.type = type;
    if (capacity) where.capacity = { [Op.gte]: capacity };
    const rooms = await Room.findAll({ where });
    res.json({ success: true, data: rooms } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Search failed' } as ApiResponse);
  }
});

export default router;
