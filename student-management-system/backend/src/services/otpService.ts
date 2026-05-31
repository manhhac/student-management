import prisma from '../config/prisma';
import redis from '../config/redis';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes } from 'date-fns';

const OTP_LENGTH = parseInt(process.env.OTP_LENGTH || '6');
const OTP_EXPIRES_IN = parseInt(process.env.OTP_EXPIRES_IN_MINUTES || '5');

function generateOTP(length: number): string {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
}

export async function sendOTP(phone: string, ipAddress: string): Promise<string> {
  // Rate limiting: Check how many OTPs have been sent from this IP/phone
  const key = `otp-rate-limit:${ipAddress}`;
  const current = await redis.get(key);
  if (current && parseInt(current) >= 5) {
    throw new Error('Quá nhiều yêu cầu, vui lòng thử lại sau');
  }

  // Increment rate limit counter
  await redis.incr(key);
  await redis.expire(key, 3600); // Expire after 1 hour

  // Generate OTP
  const otpCode = generateOTP(OTP_LENGTH);
  const expiresAt = addMinutes(new Date(), OTP_EXPIRES_IN);

  // Check if user exists, if not create a temporary one?
  let user = await prisma.user.findUnique({
    where: { phone },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        phone,
        fullName: 'New User',
      },
    });
  }

  // Create OTP log
  await prisma.oTPLog.create({
    data: {
      userId: user.id,
      otpCode,
      expiresAt,
      ipAddress,
    },
  });

  // In a real app, you would send SMS here
  console.log(`OTP for ${phone}: ${otpCode}`);

  return otpCode;
}

export async function verifyOTP(phone: string, otpCode: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { phone },
  });

  if (!user) {
    throw new Error('Tài khoản không tồn tại');
  }

  const otpLog = await prisma.oTPLog.findFirst({
    where: {
      userId: user.id,
      otpCode,
      verified: false,
      expiresAt: { gte: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpLog) {
    throw new Error('OTP không hợp lệ hoặc đã hết hạn');
  }

  // Mark OTP as verified
  await prisma.oTPLog.update({
    where: { id: otpLog.id },
    data: { verified: true },
  });

  // Mark user's phone as verified
  await prisma.user.update({
    where: { id: user.id },
    data: { phoneVerified: true },
  });

  return user.id;
}
