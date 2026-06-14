import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../models';
import { authenticateToken } from '../middleware/auth.middleware';
import { ApiResponse, JwtPayload } from '../types';
import { AuditLog } from '../models';

const router = Router();

const generateTokens = (payload: JwtPayload) => {
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN || '24h' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
  return { accessToken, refreshToken };
};

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email and password are required' } as ApiResponse);
      return;
    }

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid email or password' } as ApiResponse);
      return;
    }
    if (user.status !== 'active') {
      res.status(403).json({ success: false, error: 'Account is suspended. Contact administrator.' } as ApiResponse);
      return;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      res.status(401).json({ success: false, error: 'Invalid email or password' } as ApiResponse);
      return;
    }

    const payload: JwtPayload = {
      id: user.id, email: user.email, role: user.role as any,
      hotel_id: user.hotel_id, branch_id: user.branch_id,
    };
    const { accessToken, refreshToken } = generateTokens(payload);

    // Update last login
    await user.update({ last_login: new Date() });

    // Log the login
    await AuditLog.create({
      id: uuidv4(), user_id: user.id, user_name: user.name,
      role: user.role, action: 'USER_LOGIN', module: 'Auth',
      target: `${user.email}`, ip_address: req.ip || 'unknown',
    });

    res.json({
      success: true,
      data: {
        accessToken, refreshToken,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, hotel_id: user.hotel_id, branch_id: user.branch_id, phone: user.phone },
      },
      message: 'Login successful',
    } as ApiResponse);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' } as ApiResponse);
  }
});

// POST /api/auth/register (client registration from website)
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, id_type, id_number, nationality } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'Name, email, and password are required' } as ApiResponse);
      return;
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      res.status(409).json({ success: false, error: 'Email already registered' } as ApiResponse);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      id: uuidv4(), name, email: email.toLowerCase(),
      password: hashedPassword, role: 'client',
      hotel_id: 'hotel-1', branch_id: 'branch-1',
      phone: phone || '', status: 'active',
    });

    const payload: JwtPayload = { id: user.id, email: user.email, role: 'client', hotel_id: user.hotel_id, branch_id: user.branch_id };
    const { accessToken } = generateTokens(payload);

    res.status(201).json({
      success: true,
      data: { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
      message: 'Registration successful',
    } as ApiResponse);
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' } as ApiResponse);
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ success: false, error: 'Refresh token required' } as ApiResponse);
    return;
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as JwtPayload;
    const user = await User.findByPk(decoded.id);
    if (!user || user.status !== 'active') {
      res.status(401).json({ success: false, error: 'User not found or inactive' } as ApiResponse);
      return;
    }
    const payload: JwtPayload = { id: user.id, email: user.email, role: user.role as any, hotel_id: user.hotel_id, branch_id: user.branch_id };
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(payload);
    res.json({ success: true, data: { accessToken, refreshToken: newRefreshToken } } as ApiResponse);
  } catch {
    res.status(403).json({ success: false, error: 'Invalid refresh token' } as ApiResponse);
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const user = await User.findByPk(req.user!.id, { attributes: { exclude: ['password'] } });
    if (!user) { res.status(404).json({ success: false, error: 'User not found' } as ApiResponse); return; }
    res.json({ success: true, data: user } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' } as ApiResponse);
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req: Request, res: Response) => {
  await AuditLog.create({
    id: uuidv4(), user_id: req.user!.id, user_name: req.user!.email,
    role: req.user!.role, action: 'USER_LOGOUT', module: 'Auth',
    target: req.user!.email, ip_address: req.ip || 'unknown',
  });
  res.json({ success: true, message: 'Logged out successfully' } as ApiResponse);
});

// PUT /api/auth/change-password
router.put('/change-password', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user!.id);
    if (!user) { res.status(404).json({ success: false, error: 'User not found' } as ApiResponse); return; }
    const match = await bcrypt.compare(current_password, user.password);
    if (!match) { res.status(400).json({ success: false, error: 'Current password is incorrect' } as ApiResponse); return; }
    const hashed = await bcrypt.hash(new_password, 12);
    await user.update({ password: hashed });
    res.json({ success: true, message: 'Password changed successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' } as ApiResponse);
  }
});

export default router;
