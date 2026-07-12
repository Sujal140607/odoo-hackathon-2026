import express from "express";
import prisma from "../config/db.js";

const router = express.Router();

// Get safety and compliance summary
router.get("/summary", async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    // Expired or expiring licenses count
    const expiringSoonCount = await prisma.driver.count({
      where: {
        licenseExpiryDate: {
          lte: thirtyDaysFromNow
        }
      }
    });

    // Suspended drivers count
    const suspendedCount = await prisma.driver.count({
      where: {
        status: "SUSPENDED"
      }
    });

    // Average safety score
    const avgScoreAggregate = await prisma.driver.aggregate({
      _avg: {
        safetyScore: true
      }
    });

    // Low score count (< 75)
    const lowScoreCount = await prisma.driver.count({
      where: {
        safetyScore: {
          lt: 75
        }
      }
    });

    res.json({
      expiringSoonCount,
      suspendedCount,
      averageSafetyScore: avgScoreAggregate._avg.safetyScore || 100,
      lowScoreCount
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch safety summary", details: error.message });
  }
});

// Get drivers with expired or expiring licenses (within 30 days)
router.get("/expiring", async (req, res) => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const drivers = await prisma.driver.findMany({
      where: {
        licenseExpiryDate: {
          lte: thirtyDaysFromNow
        }
      },
      orderBy: { licenseExpiryDate: "asc" }
    });

    const enriched = drivers.map(d => {
      const isExpired = new Date(d.licenseExpiryDate) < new Date();
      const daysRemaining = Math.ceil((new Date(d.licenseExpiryDate) - new Date()) / (1000 * 60 * 60 * 24));
      return {
        ...d,
        isExpired,
        daysRemaining
      };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch expiring licenses", details: error.message });
  }
});

// Get suspended drivers
router.get("/suspended", async (req, res) => {
  try {
    const drivers = await prisma.driver.findMany({
      where: {
        status: "SUSPENDED"
      },
      orderBy: { fullName: "asc" }
    });
    res.json(drivers);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch suspended drivers", details: error.message });
  }
});

// Get drivers with safety scores below 75 (High Risk Drivers)
router.get("/risk-alerts", async (req, res) => {
  try {
    const drivers = await prisma.driver.findMany({
      where: {
        safetyScore: {
          lt: 75
        }
      },
      orderBy: { safetyScore: "asc" }
    });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch risk alerts", details: error.message });
  }
});

export default router;
