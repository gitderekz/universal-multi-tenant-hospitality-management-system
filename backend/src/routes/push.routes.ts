import { Router, Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  addSubscription, removeSubscription, sendPushNotification,
  broadcastToAll, getVapidPublicKey, type PushSubscription
} from '../config/webpush';
import { PushSubscription as PushSubModel } from '../models';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
router.use(authenticateToken);

// GET /api/push/vapid-key — get public VAPID key for frontend subscription
router.get('/vapid-key', (req: Request, res: Response) => {
  const publicKey = getVapidPublicKey();
  if (!publicKey) {
    res.status(503).json({ success: false, error: 'Web Push not configured. Set VAPID keys in .env' });
    return;
  }
  res.json({ success: true, data: { publicKey } });
});

// POST /api/push/subscribe — save push subscription
router.post('/subscribe', async (req: Request, res: Response) => {
  try {
    const subscription: PushSubscription = req.body;
    if (!subscription.endpoint || !subscription.keys) {
      res.status(400).json({ success: false, error: 'Invalid subscription object' });
      return;
    }

    // Register in memory
    addSubscription(req.user!.id, subscription);

    // Save to database
    await PushSubModel.upsert({
      id: uuidv4(),
      user_id: req.user!.id,
      endpoint: subscription.endpoint,
      keys: JSON.stringify(subscription.keys),
    });

    // Send test notification
    await sendPushNotification(subscription, {
      title: '✅ Notifications Enabled',
      body: 'You will now receive Nguzo Camp system notifications.',
      icon: '/icon-192.png',
      tag: 'welcome',
    });

    res.json({ success: true, message: 'Push subscription saved. Test notification sent.' });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ success: false, error: 'Failed to save subscription' });
  }
});

// DELETE /api/push/unsubscribe
router.delete('/unsubscribe', async (req: Request, res: Response) => {
  try {
    removeSubscription(req.user!.id);
    await PushSubModel.destroy({ where: { user_id: req.user!.id } });
    res.json({ success: true, message: 'Unsubscribed from push notifications' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to unsubscribe' });
  }
});

// POST /api/push/send — send push notification to specific user (admin only)
router.post('/send', async (req: Request, res: Response) => {
  try {
    const { user_id, title, body, data } = req.body;
    const sub = await PushSubModel.findOne({ where: { user_id } });
    if (!sub) { res.status(404).json({ success: false, error: 'No subscription found for this user' }); return; }

    const subscription: PushSubscription = {
      endpoint: sub.endpoint,
      keys: JSON.parse(sub.keys),
    };
    const sent = await sendPushNotification(subscription, { title, body, data });
    res.json({ success: sent, message: sent ? 'Push notification sent' : 'Failed to send' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to send push notification' });
  }
});

// POST /api/push/broadcast — broadcast to all subscribers (admin only)
router.post('/broadcast', async (req: Request, res: Response) => {
  try {
    const { title, body, data } = req.body;
    await broadcastToAll({ title, body, data });
    res.json({ success: true, message: 'Broadcast sent to all subscribers' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Broadcast failed' });
  }
});

export default router;
