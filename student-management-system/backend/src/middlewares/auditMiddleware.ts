import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from './authMiddleware';

export function auditMiddleware(action: string) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const oldSend = res.send;

    res.send = function(data) {
      // Log after response is sent
      setImmediate(async () => {
        try {
          await prisma.auditLog.create({
            data: {
              userId: req.user?.id,
              action,
              details: {
                method: req.method,
                url: req.originalUrl,
                statusCode: res.statusCode,
              },
              ipAddress: req.ip,
            },
          });
        } catch (error) {
          console.error('Audit log error:', error);
        }
      });

      return oldSend.call(this, data);
    };

    next();
  };
}
