import crypto from 'crypto';

export interface DeviceFingerprintData {
  userAgent: string;
  platform: string;
  timezone: string;
  language: string;
  screenWidth: number;
  screenHeight: number;
  colorDepth: number;
  hardwareConcurrency: number;
  deviceMemory: number;
}

export function generateFingerprintHash(data: DeviceFingerprintData): string {
  const fingerprintString = Object.values(data).join('|');
  return crypto.createHash('sha256').update(fingerprintString).digest('hex');
}
