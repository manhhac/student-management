import { Response } from 'express';
import prisma from '../config/prisma';
import { Prisma } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware';
import {
  AddToBlacklistSchema,
  RemoveFromBlacklistSchema,
  CreatePaymentSchema,
} from '../types/schemas';
import { calculateRiskScore } from '../services/riskService';

export const getDashboardStatsHandler = async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, blacklistCount, todayAttendance, totalPayments] = await Promise.all([
      prisma.user.count(),
      prisma.blacklistUser.count(),
      prisma.attendance.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.payment.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        blacklistCount,
        todayAttendance,
        totalRevenue: totalPayments._sum.amount?.toNumber() || 0,
      },
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllUsersHandler = async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        riskAssessments: { orderBy: { createdAt: 'desc' }, take: 1 },
        blacklistUsers: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: users });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const addToBlacklistHandler = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, reason, debtAmount } = AddToBlacklistSchema.parse(req.body);

    const blacklist = await prisma.blacklistUser.create({
      data: {
        userId,
        reason,
        debtAmount: debtAmount ? new Prisma.Decimal(debtAmount) : undefined,
      },
    });

    res.json({ success: true, data: blacklist });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const removeFromBlacklistHandler = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = RemoveFromBlacklistSchema.parse(req.body);

    await prisma.blacklistUser.delete({ where: { userId } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllBlacklistHandler = async (req: AuthRequest, res: Response) => {
  try {
    const blacklist = await prisma.blacklistUser.findMany({
      include: { user: true },
    });

    res.json({ success: true, data: blacklist });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const createPaymentHandler = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, method } = CreatePaymentSchema.parse(req.body);
    const { userId } = req.params;

    const payment = await prisma.payment.create({
      data: {
        userId,
        amount: new Prisma.Decimal(amount),
        method,
        status: 'COMPLETED',
      },
    });

    res.json({ success: true, data: payment });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
