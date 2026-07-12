import express from "express";
import prisma from "../config/db.js";

const router = express.Router();

// Get all drivers with optional search / filter
router.get("/", async (req, res) => {
  try {
    const { status, search } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { licenseNumber: { contains: search } },
        { contactNumber: { contains: search } }
      ];
    }

    const drivers = await prisma.driver.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch drivers", details: error.message });
  }
});

// Get a single driver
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

// Create a driver
router.post("/", async (req, res) => {
  try {
    const { fullName, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status } = req.body;

    if (!fullName || !licenseNumber || !licenseCategory || !licenseExpiryDate) {
      return res.status(400).json({ error: "Missing required driver fields" });
    }

    // Check if license number already exists
    const existing = await prisma.driver.findUnique({
      where: { licenseNumber }
    });
    if (existing) {
      return res.status(400).json({ error: "License number must be unique" });
    }

    const newDriver = await prisma.driver.create({
      data: {
        fullName,
        licenseNumber,
        licenseCategory,
        licenseExpiryDate: new Date(licenseExpiryDate),
        contactNumber: contactNumber || "",
        safetyScore: safetyScore !== undefined ? parseFloat(safetyScore) : 100,
        status: status || "AVAILABLE"
      }
    });

    res.status(201).json(newDriver);
  } catch (error) {
    res.status(500).json({ error: "Failed to create driver", details: error.message });
  }
});

// Update a driver
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid driver ID" });

    const { fullName, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status } = req.body;

    // Check unique license number if updated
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

// Delete a driver
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid driver ID" });

    // Check if driver has active/assigned trips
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
