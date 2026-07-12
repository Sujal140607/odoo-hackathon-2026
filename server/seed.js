import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up existing database records...");
  
  // Clean up in reverse dependency order
  await prisma.fuelLog.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.maintenance.deleteMany({});
  await prisma.trip.deleteMany({});
  await prisma.driver.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Seeding User Profiles...");
  await prisma.user.createMany({
    data: [
      {
        fullName: "Sujal Prajapati",
        email: "manager@transitops.com",
        password: "password123", // Plain text or hashed; for prototype we just set it
        role: "FLEET_MANAGER"
      },
      {
        fullName: "Alex Carter",
        email: "driver@transitops.com",
        password: "password123",
        role: "DRIVER"
      },
      {
        fullName: "Sarah Connor",
        email: "safety@transitops.com",
        password: "password123",
        role: "SAFETY_OFFICER"
      }
    ]
  });

  console.log("Seeding Vehicles...");
  const v1 = await prisma.vehicle.create({
    data: {
      registrationNumber: "MH-12-PQ-1001",
      vehicleName: "Tata Ace Gold",
      vehicleModel: "2023",
      vehicleType: "Mini Truck",
      maximumLoadCapacity: 850.0,
      odometer: 12500.0,
      acquisitionCost: 450000.0,
      status: "AVAILABLE"
    }
  });

  const v2 = await prisma.vehicle.create({
    data: {
      registrationNumber: "MH-12-RS-2002",
      vehicleName: "Mahindra Bolero",
      vehicleModel: "2024",
      vehicleType: "Pickup Truck",
      maximumLoadCapacity: 1300.0,
      odometer: 24000.0,
      acquisitionCost: 680000.0,
      status: "ON_TRIP"
    }
  });

  const v3 = await prisma.vehicle.create({
    data: {
      registrationNumber: "MH-12-TU-3003",
      vehicleName: "Eicher Pro 2049",
      vehicleModel: "2022",
      vehicleType: "Light Duty Truck",
      maximumLoadCapacity: 3500.0,
      odometer: 8500.0,
      acquisitionCost: 1200000.0,
      status: "IN_SHOP"
    }
  });

  const v4 = await prisma.vehicle.create({
    data: {
      registrationNumber: "MH-12-VW-4004",
      vehicleName: "Ashok Leyland Dost",
      vehicleModel: "2021",
      vehicleType: "Mini Truck",
      maximumLoadCapacity: 1250.0,
      odometer: 45000.0,
      acquisitionCost: 580000.0,
      status: "RETIRED"
    }
  });

  const v5 = await prisma.vehicle.create({
    data: {
      registrationNumber: "MH-12-XY-5005",
      vehicleName: "Volvo FM 420",
      vehicleModel: "2023",
      vehicleType: "Heavy Duty Truck",
      maximumLoadCapacity: 25000.0,
      odometer: 62000.0,
      acquisitionCost: 4200000.0,
      status: "AVAILABLE"
    }
  });

  console.log("Seeding Drivers...");
  
  // Expiry dates relative to today
  const today = new Date();
  const expiringSoon = new Date();
  expiringSoon.setDate(today.getDate() + 12); // Expiers in 12 days

  const alreadyExpired = new Date();
  alreadyExpired.setDate(today.getDate() - 15); // Expired 15 days ago

  const farExpiry = new Date();
  farExpiry.setDate(today.getDate() + 450); // Valid for over a year

  const d1 = await prisma.driver.create({
    data: {
      fullName: "Ramesh Kumar",
      licenseNumber: "DL-1420180098765",
      licenseCategory: "LMV-GV",
      licenseExpiryDate: farExpiry,
      contactNumber: "+91 9876543210",
      safetyScore: 94.5,
      status: "AVAILABLE"
    }
  });

  const d2 = await prisma.driver.create({
    data: {
      fullName: "Suresh Singh",
      licenseNumber: "DL-1420190012345",
      licenseCategory: "LMV-GV",
      licenseExpiryDate: expiringSoon, // Warning
      contactNumber: "+91 9876543211",
      safetyScore: 82.0,
      status: "ON_TRIP"
    }
  });

  const d3 = await prisma.driver.create({
    data: {
      fullName: "Mahesh Pal",
      licenseNumber: "DL-1420150045678",
      licenseCategory: "HMV",
      licenseExpiryDate: alreadyExpired, // Expired alert!
      contactNumber: "+91 9876543212",
      safetyScore: 91.0,
      status: "OFF_DUTY"
    }
  });

  const d4 = await prisma.driver.create({
    data: {
      fullName: "Rajesh Yadav",
      licenseNumber: "DL-1420160078901",
      licenseCategory: "LMV",
      licenseExpiryDate: farExpiry,
      contactNumber: "+91 9876543213",
      safetyScore: 62.5, // Low Safety Score Alert!
      status: "SUSPENDED"
    }
  });

  const d5 = await prisma.driver.create({
    data: {
      fullName: "Amit Sharma",
      licenseNumber: "DL-1420210088992",
      licenseCategory: "HMV",
      licenseExpiryDate: farExpiry,
      contactNumber: "+91 9876543214",
      safetyScore: 89.0,
      status: "AVAILABLE"
    }
  });

  console.log("Seeding Trips...");
  // Trip 1: Completed by Vehicle 1 and Driver 1
  const t1 = await prisma.trip.create({
    data: {
      tripNumber: "TRIP-001",
      source: "Warehouse A",
      destination: "Outlet B",
      cargoWeight: 450.0,
      plannedDistance: 120.0,
      actualDistance: 125.5,
      startTime: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      status: "COMPLETED",
      vehicleId: v1.id,
      driverId: d1.id
    }
  });

  // Trip 2: Active Dispatch by Vehicle 2 and Driver 2
  const t2 = await prisma.trip.create({
    data: {
      tripNumber: "TRIP-002",
      source: "Warehouse B",
      destination: "Outlet C",
      cargoWeight: 980.0,
      plannedDistance: 240.0,
      startTime: new Date(today.getTime() - 4 * 60 * 60 * 1000),
      status: "DISPATCHED",
      vehicleId: v2.id,
      driverId: d2.id
    }
  });

  // Trip 3: Completed by Vehicle 5 and Driver 5
  const t3 = await prisma.trip.create({
    data: {
      tripNumber: "TRIP-003",
      source: "Port Terminal 1",
      destination: "Central Depot",
      cargoWeight: 18000.0,
      plannedDistance: 450.0,
      actualDistance: 450.0,
      startTime: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      endTime: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
      status: "COMPLETED",
      vehicleId: v5.id,
      driverId: d5.id
    }
  });

  console.log("Seeding Fuel Logs...");
  await prisma.fuelLog.createMany({
    data: [
      {
        vehicleId: v1.id,
        tripId: t1.id,
        liters: 15.0,
        cost: 1500.00,
        fuelDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        vehicleId: v5.id,
        tripId: t3.id,
        liters: 110.0,
        cost: 11000.00,
        fuelDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
      }
    ]
  });

  console.log("Seeding Maintenance Records...");
  await prisma.maintenance.createMany({
    data: [
      {
        vehicleId: v3.id,
        maintenanceType: "Engine Overhaul",
        description: "Scheduled overhaul and timing belt replacement",
        cost: 25000.00,
        startDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        status: "ACTIVE"
      },
      {
        vehicleId: v1.id,
        maintenanceType: "Brake Pad Replacement",
        description: "Front break pads replacement",
        cost: 3500.00,
        startDate: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000),
        endDate: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
        status: "COMPLETED"
      }
    ]
  });

  console.log("Seeding Expenses...");
  await prisma.expense.createMany({
    data: [
      {
        vehicleId: v1.id,
        expenseType: "TOLL",
        amount: 250.00,
        description: "NH-4 National Highway Toll",
        expenseDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        vehicleId: v5.id,
        expenseType: "TOLL",
        amount: 1200.00,
        description: "Multi-State Expressway Toll",
        expenseDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        vehicleId: v2.id,
        expenseType: "OTHER",
        amount: 500.00,
        description: "State border permit charge",
        expenseDate: new Date()
      }
    ]
  });

  console.log("Database seeded successfully with dynamic mock data!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
