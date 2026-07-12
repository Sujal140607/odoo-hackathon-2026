import prisma from '../config/db.js';

/**
 * Set a driver's status.
 * Accepts an optional Prisma transaction client (`tx`) so this can run
 * inside a larger interactive transaction.
 */
async function setDriverStatus(driverId, newStatus, tx = null) {
  const db = tx || prisma;
  await db.driver.update({
    where: { id: Number(driverId) },
    data: { status: newStatus },
  });
}

/**
 * Returns true if the given license expiry date is in the past.
 */
async function isLicenseExpired(licenseExpiryDate) {
  return new Date(licenseExpiryDate) < new Date();
}

/**
 * Returns trip completion rate for a driver as a percentage (0-100).
 * Formula: completed trips / total assigned trips × 100
 */
async function getTripCompletionRate(driverId) {
  const [total, completed] = await Promise.all([
    prisma.trip.count({ where: { driverId: Number(driverId) } }),
    prisma.trip.count({ where: { driverId: Number(driverId), status: 'COMPLETED' } }),
  ]);

  if (!total || total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export { setDriverStatus, isLicenseExpired, getTripCompletionRate };
