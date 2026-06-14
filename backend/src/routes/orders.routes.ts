import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Order, OrderItem } from '../models';
import { authenticateToken } from '../middleware/auth.middleware';
import { ApiResponse } from '../types';
import { broadcastToRoom, broadcastToRoles, WS_EVENTS } from '../websocket/ws.server';
import { sendEmail, emailTemplates } from '../config/mail';

const router = Router();
router.use(authenticateToken);

// GET /api/orders
router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, status, date } = req.query;
    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (status) where.status = status;
    const orders = await Order.findAll({
      where,
      include: [{ model: OrderItem, as: 'items' }],
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, data: orders } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch orders' } as ApiResponse);
  }
});

// POST /api/orders — create new order
router.post('/', async (req: Request, res: Response) => {
  try {
    const { items: orderItems, ...orderData } = req.body;
    const total = (orderItems || []).reduce((s: number, i: { price: number; quantity: number }) => s + i.price * i.quantity, 0);

    const order = await Order.create({
      id: uuidv4(), ...orderData, total,
      waiter_id: req.user!.id,
      waiter_name: req.user!.email,
    });

    // Create order items
    if (orderItems?.length) {
      await OrderItem.bulkCreate(
        orderItems.map((item: { name: string; price: number; quantity: number; notes?: string }) => ({
          id: uuidv4(), order_id: order.id, ...item,
        }))
      );
    }

    // Real-time broadcast to kitchen/bar
    const targetRoom = orderData.type === 'drink' ? 'bar' : 'kitchen';
    broadcastToRoom(targetRoom, { type: WS_EVENTS.ORDER_CREATED, payload: { ...order.toJSON(), items: orderItems } });
    broadcastToRoom('restaurant', { type: WS_EVENTS.ORDER_CREATED, payload: order });

    // Notify relevant roles
    const targetRoles = orderData.type === 'drink' ? ['bartender', 'manager', 'super_admin'] : ['cook', 'manager', 'super_admin'];
    broadcastToRoles(targetRoles, {
      type: 'new_notification',
      payload: {
        title: orderData.type === 'drink' ? '🍹 New Drink Order' : '🍽️ New Food Order',
        message: `${orderData.type === 'food' ? 'Food' : 'Drink'} order from ${orderData.table_number ? 'Table ' + orderData.table_number : 'Room ' + orderData.room_number}`,
        type: 'info',
      },
    });

    res.status(201).json({ success: true, data: order, message: 'Order created' } as ApiResponse);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, error: 'Failed to create order' } as ApiResponse);
  }
});

// PUT /api/orders/:id/status — update order status
router.put('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status, assigned_cook } = req.body;
    const order = await Order.findByPk(req.params.id, { include: [{ model: OrderItem, as: 'items' }] });
    if (!order) { res.status(404).json({ success: false, error: 'Order not found' } as ApiResponse); return; }

    const updates: Record<string, string> = { status };
    if (assigned_cook) updates.assigned_cook = assigned_cook;
    await order.update(updates);

    // Broadcast status change
    broadcastToRoom('kitchen', { type: WS_EVENTS.ORDER_STATUS_CHANGED, payload: order });
    broadcastToRoom('bar', { type: WS_EVENTS.ORDER_STATUS_CHANGED, payload: order });
    broadcastToRoom('restaurant', { type: WS_EVENTS.ORDER_STATUS_CHANGED, payload: order });

    if (status === 'ready') {
      broadcastToRoles(['waiter', 'room_service', 'manager', 'super_admin'], {
        type: 'new_notification',
        payload: {
          title: '✅ Order Ready',
          message: `Order for ${order.table_number ? 'Table ' + order.table_number : 'Room ' + order.room_number} is ready for delivery`,
          type: 'success',
        },
      });
    }

    res.json({ success: true, data: order, message: `Order status updated to ${status}` } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update order status' } as ApiResponse);
  }
});

// DELETE /api/orders/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) { res.status(404).json({ success: false, error: 'Order not found' } as ApiResponse); return; }
    await order.update({ status: 'cancelled' });
    res.json({ success: true, message: 'Order cancelled' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to cancel order' } as ApiResponse);
  }
});

export default router;
