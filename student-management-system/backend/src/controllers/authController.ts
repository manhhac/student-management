import { Request, Response } from 'express';
import { sendOTP, verifyOTP } from '../services/otpService';
import {
  generateTokens,
  refreshAccessToken,
  loginWithPassword,
} from '../services/authService';
import { saveOrUpdateFingerprint } from '../services/fingerprintService';
import { calculateRiskScore } from '../services/riskService';
import prisma from '../config/prisma';
import { getGeoLocation } from '../utils/geo';
import {
  SendOTPSchema,
  VerifyOTPSchema,
  LoginWithPasswordSchema,
  RefreshTokenSchema,
} from '../types/schemas';

export const sendOTPHandler = async (req: Request, res: Response) => {
  try {
    const { phone } = SendOTPSchema.parse(req.body);
    await sendOTP(phone, req.ip || 'unknown');
    res.json({ success: true, message: 'OTP đã được gửi' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const verifyOTPHandler = async (req: Request, res: Response) => {
  try {
    const { phone, otpCode, fingerprint } = VerifyOTPSchema.parse(req.body);
    const userId = await verifyOTP(phone, otpCode);
    
    // Save fingerprint
    await saveOrUpdateFingerprint(userId, fingerprint);
    
    // Log login history
    const geo = getGeoLocation(req.ip || 'unknown');
    await prisma.loginHistory.create({
      data: {
        userId,
        ipAddress: req.ip || 'unknown',
        country: geo.country,
        region: geo.region,
        city: geo.city,
        isp: geo.isp,
      },
    });

    // Calculate risk score
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      await calculateRiskScore(userId, user.phone, '', req.ip || 'unknown');
    }

    // Generate tokens
    const tokens = await generateTokens(userId);
    res.json({ success: true, tokens });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const loginWithPasswordHandler = async (req: Request, res: Response) => {
  try {
    const { phone, password, fingerprint } = LoginWithPasswordSchema.parse(req.body);
    const { userId, tokens } = await loginWithPassword(phone, password);

    // Save fingerprint
    await saveOrUpdateFingerprint(userId, fingerprint);

    // Log login history
    const geo = getGeoLocation(req.ip || 'unknown');
    await prisma.loginHistory.create({
      data: {
        userId,
        ipAddress: req.ip || 'unknown',
        country: geo.country,
        region: geo.region,
        city: geo.city,
        isp: geo.isp,
      },
    });

    // Calculate risk score
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      await calculateRiskScore(userId, user.phone, '', req.ip || 'unknown');
    }

    res.json({ success: true, tokens });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const refreshTokenHandler = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = RefreshTokenSchema.parse(req.body);
    const tokens = await refreshAccessToken(refreshToken);
    res.json({ success: true, tokens });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};
