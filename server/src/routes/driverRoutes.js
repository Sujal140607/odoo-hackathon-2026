import { Router } from "express";
import prisma from "../config/db.js";
import {
  getDrivers,
  getEligibleDrivers,
  createDriver,
  updateDriverStatus,
  getTripCompletion,
} from "../controllers/driverController.js";

const router = Router();

// Eligible and trip completion routes (Driver-Dispatcher branch)
router.get("/eligible", getEligibleDrivers);
router.get("/:id/trip-completion", getTripCompletion);

// List, create, and status update routes (Driver-Dispatcher branch)
router.get("/", getDrivers);
router.post("/", createDriver);
router.patch("/:id/status", updateDriverStatus);

// Get single driver (HEAD branch)
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid driver ID" });

    const driver = await prisma.driver.findUnique({
      where: { id }
    });

    if (!driver) return res.status(404).json({ error: "Driver not found" });
    res.json(driver);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch driver", details: error.message });
  }
});

// Update driver (HEAD branch)
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid driver ID" });

    const { fullName, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status } = req.body;

    if (licenseNumber) {
      const existing = await prisma.driver.findUnique({
        where: { licenseNumber }
      });
      if (existing && existing.id !== id) {
        return res.status(400).json({ error: "License number must be unique" });
      }
    }

    const updateData = {};
    if (fullName !== undefined) updateData.fullName = fullName;
    if (licenseNumber !== undefined) updateData.licenseNumber = licenseNumber;
    if (licenseCategory !== undefined) updateData.licenseCategory = licenseCategory;
    if (licenseExpiryDate !== undefined) updateData.licenseExpiryDate = new Date(licenseExpiryDate);
    if (contactNumber !== undefined) updateData.contactNumber = contactNumber;
    if (safetyScore !== undefined) updateData.safetyScore = parseFloat(safetyScore);
    if (status !== undefined) updateData.status = status;

    const updatedDriver = await prisma.driver.update({
      where: { id },
      data: updateData
    });

    res.json(updatedDriver);
  } catch (error) {
    res.status(500).json({ error: "Failed to update driver", details: error.message });
  }
});

// Delete driver (HEAD branch)
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid driver ID" });

    const assignedTrips = await prisma.trip.findFirst({
      where: {
        driverId: id,
        status: { in: ["DRAFT", "DISPATCHED"] }
      }
    });

    if (assignedTrips) {
      return res.status(400).json({ error: "Cannot delete driver with active or dispatched trips" });
    }

    await prisma.driver.delete({
      where: { id }
    });

    res.json({ message: "Driver deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete driver", details: error.message });
  }
});

export default router;
