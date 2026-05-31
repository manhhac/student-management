import prisma from '../config/prisma';
import { DeviceFingerprintData, generateFingerprintHash } from '../utils/fingerprint';

export async function saveOrUpdateFingerprint(
  userId: string,
  fingerprintData: DeviceFingerprintData
): Promise<void> {
  const fingerprintHash = generateFingerprintHash(fingerprintData);

  const existingFingerprint = await prisma.deviceFingerprint.findFirst({
    where: {
      userId,
      fingerprintHash,
    },
  });

  if (existingFingerprint) {
    await prisma.deviceFingerprint.update({
      where: { id: existingFingerprint.id },
      data: { lastSeenAt: new Date() },
    });
  } else {
    await prisma.deviceFingerprint.create({
      data: {
        userId,
        fingerprintHash,
        ...fingerprintData,
      },
    });
  }
}
