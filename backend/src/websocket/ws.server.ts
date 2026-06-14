import { WebSocketServer, WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { JwtPayload } from '../types';
import { registerScannerClient, removeScannerClient, broadcastBarcode } from '../services/barcode.service';

interface AuthenticatedWebSocket extends WebSocket {
  user?: JwtPayload;
  roomId?: string;
  isAlive?: boolean;
}

interface WSMessage {
  type: string;
  payload?: unknown;
  room?: string;
  token?: string;
  module?: string;
  barcode?: string;
}

interface ConnectedClient {
  ws: AuthenticatedWebSocket;
  user?: JwtPayload;
  rooms: Set<string>;
  module?: string;
}

const clients = new Map<string, ConnectedClient>();

export const setupWebSocket = (server: Server): WebSocketServer => {
  const wss = new WebSocketServer({ server, path: '/ws' });

  console.log('🔌 WebSocket server ready at /ws');

  // Heartbeat — ping clients every 30s to detect disconnects
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      const client = ws as AuthenticatedWebSocket;
      if (client.isAlive === false) { client.terminate(); return; }
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  wss.on('close', () => clearInterval(heartbeatInterval));

  wss.on('connection', (ws: AuthenticatedWebSocket, req: IncomingMessage) => {
    ws.isAlive = true;
    const clientId = `client_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    clients.set(clientId, { ws, rooms: new Set() });
    console.log(`🔗 WebSocket client connected: ${clientId} (total: ${clients.size})`);

    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        handleMessage(clientId, ws, message);
      } catch (e) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      const client = clients.get(clientId);
      if (client?.module) {
        removeScannerClient(client.module, ws);
      }
      clients.delete(clientId);
      console.log(`🔌 Client disconnected: ${clientId} (total: ${clients.size})`);
    });

    ws.on('error', (err) => {
      console.error(`WebSocket error for ${clientId}:`, err.message);
    });

    // Send welcome
    ws.send(JSON.stringify({
      type: 'connected',
      payload: { clientId, message: 'Connected to Nguzo Camp WebSocket Server' },
      timestamp: new Date().toISOString(),
    }));
  });

  return wss;
};

function handleMessage(clientId: string, ws: AuthenticatedWebSocket, message: WSMessage): void {
  const client = clients.get(clientId)!;

  switch (message.type) {
    case 'auth': {
      // Authenticate via JWT
      if (!message.token) {
        ws.send(JSON.stringify({ type: 'auth_error', message: 'No token provided' }));
        return;
      }
      try {
        const decoded = jwt.verify(message.token, process.env.JWT_SECRET!) as JwtPayload;
        client.user = decoded;
        ws.user = decoded;
        clients.set(clientId, client);
        ws.send(JSON.stringify({
          type: 'auth_success',
          payload: { user: decoded.email, role: decoded.role },
        }));
      } catch {
        ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
      }
      break;
    }

    case 'join_room': {
      // Subscribe to a room (e.g., 'kitchen', 'bar', 'orders_table_5')
      if (message.room) {
        client.rooms.add(message.room);
        ws.send(JSON.stringify({ type: 'room_joined', room: message.room }));
      }
      break;
    }

    case 'leave_room': {
      if (message.room) {
        client.rooms.delete(message.room);
      }
      break;
    }

    case 'register_scanner': {
      // Register this client as a barcode scanner listener for a module
      if (message.module) {
        client.module = message.module;
        registerScannerClient(message.module, ws);
        ws.send(JSON.stringify({ type: 'scanner_registered', module: message.module }));
      }
      break;
    }

    case 'barcode_scan': {
      // Relay barcode scan event to all listeners for this module
      if (message.barcode && message.module) {
        broadcastBarcode(message.module, message.barcode);
      }
      break;
    }

    case 'ping': {
      ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
      break;
    }

    default: {
      ws.send(JSON.stringify({ type: 'unknown_message_type', received: message.type }));
    }
  }
}

// Broadcast to all clients in a specific room
export const broadcastToRoom = (room: string, event: Record<string, unknown>): void => {
  const message = JSON.stringify({ ...event, timestamp: new Date().toISOString() });
  let count = 0;
  for (const [, client] of clients) {
    if (client.rooms.has(room) && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
      count++;
    }
  }
  if (count > 0) {
    console.log(`📡 Broadcast to room "${room}": ${count} clients`);
  }
};

// Broadcast to all authenticated clients
export const broadcastToAll = (event: Record<string, unknown>): void => {
  const message = JSON.stringify({ ...event, timestamp: new Date().toISOString() });
  let count = 0;
  for (const [, client] of clients) {
    if (client.user && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
      count++;
    }
  }
};

// Broadcast to clients with specific roles
export const broadcastToRoles = (roles: string[], event: Record<string, unknown>): void => {
  const message = JSON.stringify({ ...event, timestamp: new Date().toISOString() });
  for (const [, client] of clients) {
    if (client.user && roles.includes(client.user.role) && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(message);
    }
  }
};

// WebSocket event types for real-time features
export const WS_EVENTS = {
  // Orders
  ORDER_CREATED: 'order_created',
  ORDER_STATUS_CHANGED: 'order_status_changed',
  ORDER_READY: 'order_ready',

  // Bookings
  BOOKING_CREATED: 'booking_created',
  GUEST_CHECKED_IN: 'guest_checked_in',
  GUEST_CHECKED_OUT: 'guest_checked_out',

  // Inventory
  STOCK_LOW: 'stock_low',
  STOCK_UPDATED: 'stock_updated',

  // Payments
  PAYMENT_RECEIVED: 'payment_received',

  // Notifications
  NEW_NOTIFICATION: 'new_notification',

  // System
  ROOM_STATUS_CHANGED: 'room_status_changed',
  RECREATION_EXPIRED: 'recreation_expired',
  TABLE_STATUS_CHANGED: 'table_status_changed',
};
