import prisma from '../config/db.js';
import { setDriverStatus } from './driverService.js';

/**
 * Validates whether a trip can be dispatched.
 * Returns { valid: boolean, errors: string[] }
 */
async function validateDispatch(vehicle, driver, cargoWeight) {
  const errors = [];

  if (vehicle.status !== 'AVAILABLE') {
    errors.push(`Vehicle is not available (current status: ${vehicle.status})`);
  }
  if (driver.status !== 'AVAILABLE') {
    errors.push(`Driver is not available (current status: ${driver.status})`);
  }
  if (new Date(driver.licenseExpiryDate) < new Date()) {
    errors.push('Driver license has expired');
  }
  if (Number(cargoWeight) > Number(vehicle.maximumLoadCapacity)) {
    const overage = Number(cargoWeight) - Number(vehicle.maximumLoadCapacity);
    errors.push(
      `Vehicle Capacity ${vehicle.maximumLoadCapacity} kg, Cargo Weight ${cargoWeight} kg — Capacity exceeded by ${overage} kg → dispatch blocked`
    );
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Transitions a trip from DRAFT → DISPATCHED.
 * Uses Prisma interactive transaction for atomicity.
 */
async function dispatchTrip(tripId) {
  try {
    return await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.findUnique({ where: { id: Number(tripId) } });
      if (!trip) return { success: false, errors: ['Trip not found'] };
      if (trip.status !== 'DRAFT') {
        return { success: false, errors: [`Trip cannot be dispatched from status: ${trip.status}`] };
      }

      const vehicle = await tx.vehicle.findUnique({ where: { id: trip.vehicleId } });
      const driver = await tx.driver.findUnique({ where: { id: trip.driverId } });

      const { valid, errors } = await validateDispatch(vehicle, driver, trip.cargoWeight);
      if (!valid) return { success: false, errors };

      await tx.trip.update({
        where: { id: Number(tripId) },
        data: { status: 'DISPATCHED', startTime: new Date() },
      });

      await tx.vehicle.update({
        where: { id: vehicle.id },
        data: { status: 'ON_TRIP' },
      });

      await setDriverStatus(driver.id, 'ON_TRIP', tx);

      return { success: true };
    });
  } catch (err) {
    throw err;
  }
}

/**
 * Transitions a trip from DISPATCHED → COMPLETED.
 * Updates odometer and resets vehicle/driver to AVAILABLE.
 * Optionally creates a FuelLog entry.
 */
async function completeTrip(tripId, { actualDistance, fuelLiters, fuelCost }) {
  try {
    return await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.findUnique({ where: { id: Number(tripId) } });
      if (!trip) return { success: false, errors: ['Trip not found'] };
      if (trip.status !== 'DISPATCHED') {
        return { success: false, errors: [`Trip cannot be completed from status: ${trip.status}`] };
      }

      await tx.trip.update({
        where: { id: Number(tripId) },
        data: {
          status: 'COMPLETED',
          endTime: new Date(),
          actualDistance: actualDistance ? Number(actualDistance) : null,
        },
      });

      // Advance vehicle odometer and reset status
      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: {
          status: 'AVAILABLE',
          odometer: { increment: Number(actualDistance) || 0 },
        },
      });

      // Create FuelLog entry if fuel data provided
      if (fuelLiters && Number(fuelLiters) > 0) {
        await tx.fuelLog.create({
          data: {
            vehicleId: trip.vehicleId,
            tripId: trip.id,
            liters: Number(fuelLiters),
            cost: Number(fuelCost) || 0,
            fuelDate: new Date(),
          },
        });
      }

      // Reset driver status
      await setDriverStatus(trip.driverId, 'AVAILABLE', tx);

      return { success: true };
    });
  } catch (err) {
    throw err;
  }
}

/**
 * Transitions a trip from DISPATCHED → CANCELLED.
 * Resets vehicle and driver to AVAILABLE.
 */
async function cancelTrip(tripId) {
  try {
    return await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.findUnique({ where: { id: Number(tripId) } });
      if (!trip) return { success: false, errors: ['Trip not found'] };
      if (trip.status !== 'DISPATCHED') {
        return { success: false, errors: [`Only Dispatched trips can be cancelled (current: ${trip.status})`] };
      }

      await tx.trip.update({
        where: { id: Number(tripId) },
        data: { status: 'CANCELLED' },
      });

      await tx.vehicle.update({
        where: { id: trip.vehicleId },
        data: { status: 'AVAILABLE' },
      });

      await setDriverStatus(trip.driverId, 'AVAILABLE', tx);

      return { success: true };
    });
  } catch (err) {
    throw err;
  }
}

export { validateDispatch, dispatchTrip, completeTrip, cancelTrip };
