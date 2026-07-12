import prisma from '../config/db.js';
import { setDriverStatus, getTripCompletionRate } from '../services/driverService.js';

// GET /api/drivers — list all, supports ?search= and ?status=
export async function getDrivers(req, res) {
  try {
    const { search = '', status = '' } = req.query;

    const where = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { licenseNumber: { contains: search } },
      ];
    }
    if (status) {
      where.status = status;
    }

    const drivers = await prisma.driver.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: drivers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/drivers/eligible — AVAILABLE + valid license
export async function getEligibleDrivers(req, res) {
  try {
    const drivers = await prisma.driver.findMany({
      where: {
        status: 'AVAILABLE',
        licenseExpiryDate: { gte: new Date() },
      },
      orderBy: { fullName: 'asc' },
    });

    res.json({ success: true, data: drivers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// POST /api/drivers — create driver
export async function createDriver(req, res) {
  try {
    const { fullName, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore } = req.body;

    if (!fullName || !licenseNumber || !licenseCategory || !licenseExpiryDate) {
      return res.status(400).json({
        success: false,
        errors: ['fullName, licenseNumber, licenseCategory, and licenseExpiryDate are required'],
      });
    }

    const created = await prisma.driver.create({
      data: {
        fullName,
        licenseNumber,
        licenseCategory,
        licenseExpiryDate: new Date(licenseExpiryDate),
        contactNumber: contactNumber || '',
        ...(safetyScore ? { safetyScore: Number(safetyScore) } : {}),
      },
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({
        success: false,
        errors: ['A driver with this license number already exists'],
      });
    }
    res.status(500).json({ success: false, message: err.message });
  }
}

// PATCH /api/drivers/:id/status — set driver status
export async function updateDriverStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'SUSPENDED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        errors: [`Status must be one of: ${validStatuses.join(', ')}`],
      });
    }

    await setDriverStatus(id, status);

    const updated = await prisma.driver.findUnique({ where: { id: Number(id) } });
    if (!updated) return res.status(404).json({ success: false, message: 'Driver not found' });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/drivers/:id/trip-completion — trip completion percentage
export async function getTripCompletion(req, res) {
  try {
    const { id } = req.params;
    const rate = await getTripCompletionRate(id);
    res.json({ success: true, data: { driverId: id, completionRate: rate } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}
