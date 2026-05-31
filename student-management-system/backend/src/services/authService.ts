import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { v4 as uuidv4 } from 'uuid';
import { addDays } from 'date-fns';
import { verifyPassword, hashPassword } from '../utils/hash';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function generateTokens(userId: string): Promise<AuthTokens> {
  const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_ACCESS_EXPIRES_IN });
  
  // Delete old refresh tokens
  await prisma.refreshToken.deleteMany({ where: { userId } });
  
  const refreshToken = uuidv4();
  await prisma.refreshToken.create({
    data: {
      userId,
      token: refreshToken,
      expiresAt: addDays(new Date(), 7),
    },
  });

  return { accessToken, refreshToken };
}

export async function refreshAccessToken(refreshToken: string): Promise<AuthTokens> {
  const storedToken = await prisma.refreshToken.findFirst({
    where: {
      token: refreshToken,
      expiresAt: { gte: new Date() },
    },
  });

  if (!storedToken) {
    throw new Error('Refresh token không hợp lệ');
  }

  return generateTokens(storedToken.userId);
}

export async function loginWithPassword(
  phone: string,
  password: string
): Promise<{ userId: string; tokens: AuthTokens }> {
  const user = await prisma.user.findUnique({
    where: { phone },
  });

  if (!user || !user.password) {
    throw new Error('Số điện thoại hoặc mật khẩu không đúng');
  }

  const isPasswordValid = await verifyPassword(user.password, password);
  if (!isPasswordValid) {
    throw new Error('Số điện thoại hoặc mật khẩu không đúng');
  }

  const tokens = await generateTokens(user.id);
  return { userId: user.id, tokens };
}

export async function revokeAllTokens(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
}
