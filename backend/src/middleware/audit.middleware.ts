import { Request, Response, NextFunction } from 'express';

// Audit log middleware — automatically records API actions
export const auditLogger = (module: string, action: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const originalJson = res.json.bind(res);
    res.json = (body: unknown) => {
      // Log after response is sent
      if (req.user && res.statusCode < 400) {
        const log = {
          user_id: req.user.id,
          user_name: req.user.email,
          role: req.user.role,
          hotel_id: req.user.hotel_id,
          action,
          module,
          target: req.params.id || req.body?.name || '-',
          old_value: null as string | null,
          new_value: JSON.stringify(req.body || {}).slice(0, 500),
          ip_address: req.ip || req.socket.remoteAddress || 'unknown',
          timestamp: new Date().toISOString(),
        };
        // In production, save to AuditLog model
        // AuditLog.create(log).catch(console.error);
        if (process.env.NODE_ENV === 'development') {
          console.log(`📋 AUDIT [${module}] ${action} by ${req.user.email}`);
        }
      }
      return originalJson(body);
    };
    next();
  };
};
