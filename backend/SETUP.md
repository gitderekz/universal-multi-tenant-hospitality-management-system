# Nguzo Camp Backend — Setup Guide

## Prerequisites
- Node.js 18+
- XAMPP (Apache + MySQL running)
- npm or pnpm

---

## Step 1: Start XAMPP
1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL**
3. Open phpMyAdmin: http://localhost/phpmyadmin
4. Create database: `CREATE DATABASE nguzo_camp_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

---

## Step 2: Configure Environment
```bash
cd backend
cp .env.example .env
```
Edit `.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=        # Leave empty for XAMPP default
DB_NAME=nguzo_camp_db
```

---

## Step 3: Gmail SMTP Setup
1. Go to your Gmail account → Security
2. Enable **2-Step Verification**
3. Go to **App Passwords** → Generate 16-char password
4. Add to `.env`:
```
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

---

## Step 4: Web Push VAPID Keys
```bash
npx web-push generate-vapid-keys
```
Copy the output to `.env`:
```
VAPID_PUBLIC_KEY=BEl62...
VAPID_PRIVATE_KEY=UUxI4...
```

---

## Step 5: Install Dependencies & Start
```bash
cd backend
npm install
npm run dev     # Development with auto-reload
# OR
npm run build   # Build TypeScript
npm start       # Production
```

---

## Step 6: Seed Database
```bash
npm run setup   # Runs migrate + seed
# OR manually:
npm run migrate  # Create all tables
npm run seed     # Insert sample data
```

---

## Step 7: Frontend Configuration
Create `.env` in the frontend root:
```
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001/ws
```

---

## Endpoints Summary
| Service | URL |
|---------|-----|
| REST API | http://localhost:3001/api |
| WebSocket | ws://localhost:3001/ws |
| Health Check | http://localhost:3001/api/health |
| PDF Download | POST http://localhost:3001/api/pdf/receipt |
| Email (SMTP) | Auto via Gmail on contact/booking |
| Push Notify | POST http://localhost:3001/api/push/subscribe |
| Barcode Scan | GET http://localhost:3001/api/barcode/lookup/:barcode |

---

## Barcode Scanner (USB HID)
Most USB barcode scanners work in **keyboard emulation mode** — no driver needed.
- Connect scanner via USB
- The frontend auto-detects keystrokes and processes barcodes
- See `/api/barcode/hid-guide` for code snippet

---

## Demo Login Credentials
| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@nguzolodge.com | admin123 |
| Manager | manager@nguzolodge.com | manager123 |
| Receptionist | reception@nguzolodge.com | reception123 |
| Cashier | cashier@nguzolodge.com | cashier123 |
| Waiter | waiter@nguzolodge.com | waiter123 |
| Chef | cook@nguzolodge.com | cook123 |
| Bartender | bar@nguzolodge.com | bar123 |
| Accountant | accountant@nguzolodge.com | account123 |

---

## Folder Structure
```
backend/
├── src/
│   ├── server.ts          # Main Express server
│   ├── config/
│   │   ├── database.ts    # Sequelize + MySQL config
│   │   ├── mail.ts        # Gmail SMTP (Nodemailer)
│   │   └── webpush.ts     # Web Push (VAPID)
│   ├── models/
│   │   └── index.ts       # All Sequelize models (30+ tables)
│   ├── routes/
│   │   ├── index.ts       # Main router (all CRUD routes)
│   │   ├── auth.routes.ts # Auth: login, register, refresh
│   │   ├── rooms.routes.ts
│   │   ├── orders.routes.ts
│   │   ├── messages.routes.ts # Gmail SMTP replies
│   │   ├── pdf.routes.ts  # PDF generation
│   │   ├── push.routes.ts # Web Push notifications
│   │   └── barcode.routes.ts  # Barcode scanner
│   ├── middleware/
│   │   ├── auth.middleware.ts # JWT verification + RBAC
│   │   └── audit.middleware.ts
│   ├── services/
│   │   ├── pdf.service.ts      # PDFKit receipt/invoice generation
│   │   └── barcode.service.ts  # HID barcode scanner
│   └── websocket/
│       └── ws.server.ts    # Real-time WebSocket server
├── seeders/
│   └── 20260614000001-seed-all-data.ts
├── public/
│   └── sw.ts              # Service Worker for Web Push
├── .env                   # Environment variables
├── .env.example           # Template
├── SETUP.md               # This file
└── package.json
```
