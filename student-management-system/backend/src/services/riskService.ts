import prisma from '../config/prisma';
import { calculateDistance } from '../utils/geo';

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
  reasons: string[];
}

export async function calculateRiskScore(
  userId: string,
  userPhone: string,
  fingerprintHash: string,
  ipAddress: string,
  latitude?: number,
  longitude?: number
): Promise<RiskResult> {
  let score = 0;
  const reasons: string[] = [];

  // 1. Check if phone exists in blacklist
  const blacklistedUser = await prisma.blacklistUser.findFirst({
    where: {
      user: {
        phone: userPhone,
      },
    },
  });

  if (blacklistedUser) {
    score += 100;
    reasons.push('Số điện thoại trùng với tài khoản trong blacklist');
  }

  // 2. Check fingerprint match with blacklisted users
  const fingerprintMatches = await prisma.deviceFingerprint.findMany({
    where: {
      fingerprintHash,
      user: {
        blacklistUsers: {
          some: {},
        },
      },
    },
  });

  if (fingerprintMatches.length > 0) {
    score += 50;
    reasons.push('Fingerprint trùng với tài khoản trong blacklist');
  }

  // 3. Check IP usage in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const ipLogins = await prisma.loginHistory.findMany({
    where: {
      ipAddress,
      createdAt: {
        gte: thirtyDaysAgo,
      },
    },
    include: {
      user: {
        include: {
          blacklistUsers: true,
        },
      },
    },
  });

  const uniqueIps = new Set(ipLogins.map(log => log.userId));
  if (uniqueIps.size > 1) {
    score += 20;
    reasons.push(`IP đã được sử dụng bởi ${uniqueIps.size} tài khoản khác trong 30 ngày qua`);
  }

  if (uniqueIps.size > 5) {
    score += 30;
    reasons.push('IP đã được sử dụng bởi hơn 5 tài khoản');
  }

  // 4. Check attendance location proximity
  if (latitude && longitude) {
    const recentAttendances = await prisma.attendance.findMany({
      where: {
        userId: {
          not: userId,
        },
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    for (const att of recentAttendances) {
      if (att.latitude && att.longitude) {
        const distance = calculateDistance(
          latitude,
          longitude,
          att.latitude,
          att.longitude
        );
        if (distance <= 100) { // 100 meters
          score += 15;
          reasons.push('Vị trí điểm danh trùng với tài khoản khác trong bán kính 100m');
          break;
        }
      }
    }
  }

  // Determine risk level
  let level: RiskLevel;
  if (score >= 100) {
    level = RiskLevel.CRITICAL;
  } else if (score >= 60) {
    level = RiskLevel.HIGH;
  } else if (score >= 30) {
    level = RiskLevel.MEDIUM;
  } else {
    level = RiskLevel.LOW;
  }

  // Save risk assessment
  await prisma.riskAssessment.create({
    data: {
      userId,
      score,
      level,
      reasons,
    },
  });

  return { score, level, reasons };
}
