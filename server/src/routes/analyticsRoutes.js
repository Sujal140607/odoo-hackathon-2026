import express from "express";
import prisma from "../config/db.js";

const router = express.Router();

// 1. Get dashboard KPIs
router.get("/kpis", async (req, res) => {
  try {
    const activeVehicles = await prisma.vehicle.count({ where: { status: "ON_TRIP" } });
    const availableVehicles = await prisma.vehicle.count({ where: { status: "AVAILABLE" } });
    const maintenanceVehicles = await prisma.vehicle.count({ where: { status: "IN_SHOP" } });
    const totalVehicles = await prisma.vehicle.count();

    const activeTrips = await prisma.trip.count({ where: { status: "DISPATCHED" } });
    const pendingTrips = await prisma.trip.count({ where: { status: "DRAFT" } });
    const completedTrips = await prisma.trip.count({ where: { status: "COMPLETED" } });

    const driversOnDuty = await prisma.driver.count({
      where: {
        status: { in: ["ON_TRIP", "AVAILABLE"] }
      }
    });

    const fleetUtilization = totalVehicles > 0
      ? (activeVehicles / totalVehicles) * 100
      : 0;

    res.json({
      activeVehicles,
      availableVehicles,
      maintenanceVehicles,
      totalVehicles,
      activeTrips,
      pendingTrips,
      completedTrips,
      driversOnDuty,
      fleetUtilization: parseFloat(fleetUtilization.toFixed(2))
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch KPIs", details: error.message });
  }
});

// Helper: Calculate vehicle statistics
async function getVehicleStats() {
  const vehicles = await prisma.vehicle.findMany({
    include: {
      trips: {
        where: { status: "COMPLETED" }
      },
      maintenanceLogs: true,
      fuelLogs: true,
      expenses: true
    }
  });

  return vehicles.map(vehicle => {
    // Total distance from completed trips
    const totalDistance = vehicle.trips.reduce((sum, t) => sum + (t.actualDistance || t.plannedDistance || 0), 0);

    // Maintenance cost aggregation
    const maintenanceCost = vehicle.maintenanceLogs.reduce((sum, m) => sum + m.cost, 0);

    // Fuel cost aggregation
    const fuelCost = vehicle.fuelLogs.reduce((sum, f) => sum + f.cost, 0);
    const fuelLiters = vehicle.fuelLogs.reduce((sum, f) => sum + f.liters, 0);

    // Other expenses (excluding fuel and maintenance if already logged there, but let's aggregate general expenses)
    const otherExpenses = vehicle.expenses
      .filter(e => e.expenseType !== "FUEL" && e.expenseType !== "MAINTENANCE")
      .reduce((sum, e) => sum + e.amount, 0);

    const totalOperationalCost = fuelCost + maintenanceCost + otherExpenses;

    // Fuel Efficiency = Distance / Fuel Liters
    const fuelEfficiency = fuelLiters > 0 ? (totalDistance / fuelLiters) : 0;

    // Revenue assumption: $15.0 per km/mile of planned/actual distance
    const revenue = totalDistance * 15.0;

    // Vehicle ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
    const roi = vehicle.acquisitionCost > 0
      ? (revenue - totalOperationalCost) / vehicle.acquisitionCost
      : 0;

    return {
      id: vehicle.id,
      registrationNumber: vehicle.registrationNumber,
      vehicleName: vehicle.vehicleName,
      vehicleModel: vehicle.vehicleModel,
      vehicleType: vehicle.vehicleType,
      status: vehicle.status,
      odometer: vehicle.odometer,
      acquisitionCost: vehicle.acquisitionCost,
      totalDistance: parseFloat(totalDistance.toFixed(2)),
      fuelCost: parseFloat(fuelCost.toFixed(2)),
      maintenanceCost: parseFloat(maintenanceCost.toFixed(2)),
      otherExpenses: parseFloat(otherExpenses.toFixed(2)),
      totalOperationalCost: parseFloat(totalOperationalCost.toFixed(2)),
      fuelEfficiency: parseFloat(fuelEfficiency.toFixed(2)),
      revenue: parseFloat(revenue.toFixed(2)),
      roi: parseFloat((roi * 100).toFixed(2)) // express as percentage
    };
  });
}

// 2. Get vehicle performance report
router.get("/vehicles", async (req, res) => {
  try {
    const stats = await getVehicleStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch vehicle performance stats", details: error.message });
  }
});

// 3. Export CSV report
router.get("/export-csv", async (req, res) => {
  try {
    const stats = await getVehicleStats();

    // Build CSV content
    const headers = [
      "Registration Number",
      "Vehicle Name/Model",
      "Type",
      "Status",
      "Total Distance Run (km)",
      "Fuel Cost ($)",
      "Maintenance Cost ($)",
      "Total Operational Cost ($)",
      "Fuel Efficiency (km/L)",
      "Estimated Revenue ($)",
      "Acquisition Cost ($)",
      "ROI (%)"
    ];

    const rows = stats.map(s => [
      s.registrationNumber,
      `"${s.vehicleName} ${s.vehicleModel}"`,
      s.vehicleType,
      s.status,
      s.totalDistance,
      s.fuelCost,
      s.maintenanceCost,
      s.totalOperationalCost,
      s.fuelEfficiency,
      s.revenue,
      s.acquisitionCost,
      s.roi
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=transitops_fleet_report.csv");
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ error: "Failed to export CSV", details: error.message });
  }
});

export default router;
