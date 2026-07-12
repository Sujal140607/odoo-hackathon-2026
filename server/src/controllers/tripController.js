import prisma from '../config/db.js';
import { dispatchTrip, completeTrip, cancelTrip } from '../services/tripService.js';

export async function getAvailableVehicles(req, res) {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { status: 'AVAILABLE' },
    });
    res.json({ success: true, data: vehicles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// Helper: include vehicle + driver in trip queries
const TRIP_INCLUDE = {
  vehicle: { select: { id: true, vehicleName: true, registrationNumber: true, maximumLoadCapacity: true } },
  driver: { select: { id: true, fullName: true, licenseNumber: true } },
};

// GET /api/trips — list all trips, supports ?status=
export async function getTrips(req, res) {
  try {
    const { status = '' } = req.query;

    const where = {};
    if (status) where.status = status;

    const trips = await prisma.trip.findMany({
      where,
      include: TRIP_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: trips });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/trips — create trip as DRAFT
export async function createTrip(req, res) {
  try {
    const {
      source, destination, vehicleId, driverId,
      cargoWeight, plannedDistance,
    } = req.body;

    if (!source || !destination || !vehicleId || !driverId || !cargoWeight || !plannedDistance) {
      return res.status(400).json({
        success: false,
        errors: ['source, destination, vehicleId, driverId, cargoWeight, plannedDistance are required'],
      });
    }

    // Auto-generate unique tripNumber
    const tripNumber = `TRIP-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const created = await prisma.trip.create({
      data: {
        tripNumber,
        source,
        destination,
        vehicleId: Number(vehicleId),
        driverId: Number(driverId),
        cargoWeight: Number(cargoWeight),
        plannedDistance: Number(plannedDistance),
        startTime: new Date(),
      },
      include: TRIP_INCLUDE,
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/trips/:id/dispatch — validate + transition to DISPATCHED
export async function dispatch(req, res) {
  try {
    const { id } = req.params;
    const result = await dispatchTrip(id);

    if (!result.success) {
      return res.status(400).json({ success: false, errors: result.errors });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: Number(id) },
      include: TRIP_INCLUDE,
    });
    res.json({ success: true, data: trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/trips/:id/complete
export async function complete(req, res) {
  try {
    const { id } = req.params;
    const { actualDistance, fuelLiters, fuelCost } = req.body;

    const result = await completeTrip(id, { actualDistance, fuelLiters, fuelCost });
    if (!result.success) {
      return res.status(400).json({ success: false, errors: result.errors });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: Number(id) },
      include: TRIP_INCLUDE,
    });
    res.json({ success: true, data: trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/trips/:id/cancel
export async function cancel(req, res) {
  try {
    const { id } = req.params;
    const result = await cancelTrip(id);

    if (!result.success) {
      return res.status(400).json({ success: false, errors: result.errors });
    }

    const trip = await prisma.trip.findUnique({
      where: { id: Number(id) },
      include: TRIP_INCLUDE,
    });
    res.json({ success: true, data: trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}
