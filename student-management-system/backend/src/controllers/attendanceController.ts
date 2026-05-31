import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middlewares/authMiddleware';
import { AttendanceSchema } from '../types/schemas';
import { calculateRiskScore } from '../services/riskService';
import { getGeoLocation } from '../utils/geo';

export const checkInHandler = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Check if user is blacklisted
    const isBlacklisted = await prisma.blacklistUser.findUnique({
      where: { userId: req.user.id },
    });
    if (isBlacklisted) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa' });
    }

    const { latitude, longitude, accuracy } = AttendanceSchema.parse(req.body);

    // Create attendance record
    const attendance = await prisma.attendance.create({
      data: {
        userId: req.user.id,
        latitude,
        longitude,
        accuracy,
      },
    });

    // Log to login history too
    const geo = getGeoLocation(req.ip || 'unknown');
    await prisma.loginHistory.create({
      data: {
        userId: req.user.id,
        ipAddress: req.ip || 'unknown',
        country: geo.country,
        region: geo.region,
        city: geo.city,
        isp: geo.isp,
      },
    });

    // Re-calculate risk score with location data
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (user) {
      await calculateRiskScore(
        req.user.id,
        user.phone,
        '',
        req.ip || 'unknown',
        latitude,
        longitude
      );
    }

    res.json({ success: true, data: attendance });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getMyAttendanceHandler = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const attendances = await prisma.attendance.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: attendances });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
