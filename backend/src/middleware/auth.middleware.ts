import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JwtPayload, ApiResponse } from '../types';

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    const response: ApiResponse = { success: false, error: 'Access token required' };
    res.status(401).json(response);
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    const response: ApiResponse = { success: false, error: 'Invalid or expired token' };
    res.status(403).json(response);
  }
};

// Optional auth — doesn't block if no token
export const optionalAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    } catch {}
  }
  next();
};

// RBAC — check if user has required role
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Access denied. Required roles: ${roles.join(', ')}`,
      });
      return;
    }
    next();
  };
};

export const ADMIN_ROLES = ['super_admin', 'system_developer', 'owner', 'manager'];
export const FINANCE_ROLES = [...ADMIN_ROLES, 'accountant', 'cashier'];
export const KITCHEN_ROLES = [...ADMIN_ROLES, 'cook'];
export const BAR_ROLES = [...ADMIN_ROLES, 'bartender'];
export const WAITER_ROLES = [...ADMIN_ROLES, 'waiter', 'room_service'];
export const STOCK_ROLES = [...ADMIN_ROLES, 'stock_manager'];
export const RECEPTION_ROLES = [...ADMIN_ROLES, 'receptionist'];
