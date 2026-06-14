import 'dotenv/config';
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import http from 'http';
import { connectDB } from './config/database';
import { setupWebSocket } from './websocket/ws.server';
import apiRoutes from './routes';

const app: Application = express();
const server = http.createServer(app);
const PORT = parseInt(process.env.PORT || '3001');

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for development
  crossOriginEmbedderPolicy: false,
}));

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:4173',
    'http://127.0.0.1:5173',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ── Rate limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX || '200'),
  message: { success: false, error: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Static files ──────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/public', express.static(path.join(__dirname, '../public')));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api', apiRoutes);

// ── Root endpoint ─────────────────────────────────────────────────────────────
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Nguzo Camp Hotel Management System — Backend API',
    version: '1.0.0',
    status: 'running',
    docs: '/api/health',
    endpoints: {
      auth: 'POST /api/auth/login | POST /api/auth/register | POST /api/auth/refresh',
      rooms: 'GET|POST|PUT|DELETE /api/rooms',
      bookings: 'GET|POST|PUT|DELETE /api/bookings',
      orders: 'GET|POST|PUT|DELETE /api/orders',
      inventory: 'GET|POST|PUT|DELETE /api/inventory',
      procurement: 'GET|POST|PUT|DELETE /api/procurement',
      messages: 'GET|POST|PUT /api/messages | POST /api/messages/:id/reply',
      pdf: 'POST /api/pdf/receipt | POST /api/pdf/invoice',
      push: 'GET /api/push/vapid-key | POST /api/push/subscribe',
      barcode: 'GET /api/barcode/lookup/:barcode | GET /api/barcode/hid-guide',
      websocket: 'ws://localhost:' + PORT + '/ws',
    },
    database: {
      host: process.env.DB_HOST,
      name: process.env.DB_NAME,
      instructions: 'Start XAMPP and ensure MySQL is running before starting this server',
    },
  });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

// ── Start server ──────────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    // Connect to MySQL (XAMPP must be running)
    await connectDB();

    // Setup WebSocket server
    const wss = setupWebSocket(server);
    console.log('🔌 WebSocket server attached to HTTP server at /ws');

    // Start HTTP server
    server.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════════════════');
      console.log('  🏨  NGUZO CAMP HOTEL MANAGEMENT SYSTEM — BACKEND SERVER');
      console.log('═══════════════════════════════════════════════════════════');
      console.log(`  🚀 HTTP  API  : http://localhost:${PORT}/api`);
      console.log(`  🔌 WebSocket  : ws://localhost:${PORT}/ws`);
      console.log(`  📊 Health     : http://localhost:${PORT}/api/health`);
      console.log(`  🗄️  Database   : MySQL @ ${process.env.DB_HOST}:${process.env.DB_PORT} / ${process.env.DB_NAME}`);
      console.log(`  📧 Gmail SMTP : ${process.env.GMAIL_USER || 'NOT CONFIGURED'}`);
      console.log(`  🔔 Web Push   : ${process.env.VAPID_PUBLIC_KEY ? 'CONFIGURED ✓' : 'NOT CONFIGURED'}`);
      console.log(`  🌍 CORS Origin: ${process.env.FRONTEND_URL}`);
      console.log(`  📦 Environment: ${process.env.NODE_ENV}`);
      console.log('═══════════════════════════════════════════════════════════');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// ── Graceful shutdown ─────────────────────────────────────────────────────────
const shutdown = async () => {
  console.log('\n⏳ Gracefully shutting down...');
  server.close(() => {
    console.log('✅ HTTP server closed');
    process.exit(0);
  });
  setTimeout(() => { console.error('❌ Forced shutdown'); process.exit(1); }, 10000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('uncaughtException', (error) => { console.error('Uncaught Exception:', error); });
process.on('unhandledRejection', (reason) => { console.error('Unhandled Rejection:', reason); });

export default app;
