import webPush from 'web-push';
import dotenv from 'dotenv';

dotenv.config();

// Configure VAPID keys for Web Push
// Generate keys: npx web-push generate-vapid-keys
webPush.setVapidDetails(
  process.env.VAPID_SUBJECT || 'mailto:admin@nguzolodge.co.tz',
  process.env.VAPID_PUBLIC_KEY || '',
  process.env.VAPID_PRIVATE_KEY || ''
);

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
  actions?: { action: string; title: string }[];
  tag?: string;
  renotify?: boolean;
  requireInteraction?: boolean;
}

// In-memory subscription store (in production, save to DB)
const subscriptions = new Map<string, PushSubscription>();

export const addSubscription = (userId: string, subscription: PushSubscription): void => {
  subscriptions.set(userId, subscription);
};

export const removeSubscription = (userId: string): void => {
  subscriptions.delete(userId);
};

export const sendPushNotification = async (
  subscription: PushSubscription,
  payload: PushPayload
): Promise<boolean> => {
  try {
    await webPush.sendNotification(subscription, JSON.stringify(payload));
    return true;
  } catch (error: any) {
    if (error.statusCode === 410) {
      // Subscription expired — remove it
      console.log('Push subscription expired, removing...');
    } else {
      console.error('Push notification failed:', error);
    }
    return false;
  }
};

export const broadcastPushNotification = async (
  userIds: string[],
  payload: PushPayload
): Promise<void> => {
  const promises = userIds.map(userId => {
    const sub = subscriptions.get(userId);
    if (sub) return sendPushNotification(sub, payload);
    return Promise.resolve(false);
  });
  await Promise.allSettled(promises);
};

export const broadcastToAll = async (payload: PushPayload): Promise<void> => {
  const promises = Array.from(subscriptions.values()).map(sub =>
    sendPushNotification(sub, payload)
  );
  await Promise.allSettled(promises);
};

export const getVapidPublicKey = (): string => {
  return process.env.VAPID_PUBLIC_KEY || '';
};

export default webPush;
