import { z } from 'zod';

export const SendOTPSchema = z.object({
  phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
});

export const VerifyOTPSchema = z.object({
  phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
  otpCode: z.string().length(6, 'OTP phải có 6 chữ số'),
  fingerprint: z.object({
    userAgent: z.string(),
    platform: z.string(),
    timezone: z.string(),
    language: z.string(),
    screenWidth: z.number(),
    screenHeight: z.number(),
    colorDepth: z.number(),
    hardwareConcurrency: z.number(),
    deviceMemory: z.number(),
  }),
});

export const LoginWithPasswordSchema = z.object({
  phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  fingerprint: z.object({
    userAgent: z.string(),
    platform: z.string(),
    timezone: z.string(),
    language: z.string(),
    screenWidth: z.number(),
    screenHeight: z.number(),
    colorDepth: z.number(),
    hardwareConcurrency: z.number(),
    deviceMemory: z.number(),
  }),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export const AttendanceSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  accuracy: z.number(),
});

export const CreatePaymentSchema = z.object({
  amount: z.number().positive(),
  method: z.enum(['CASH', 'BANK_TRANSFER', 'MOMO', 'ZALOPAY']),
});

export const AddToBlacklistSchema = z.object({
  userId: z.string().uuid(),
  reason: z.string().min(5, 'Lý do phải có ít nhất 5 ký tự'),
  debtAmount: z.number().optional(),
});

export const RemoveFromBlacklistSchema = z.object({
  userId: z.string().uuid(),
});
