import { PrismaClient } from '../src/generated/client/index.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding TransitOps database...');

  // Seed vehicles (teammate's model — included for standalone testing)
  await prisma.vehicle.createMany({
    skipDuplicates: true,
    data: [
      {
        registrationNumber: 'MH12AB1234',
        vehicleName: 'Tata Prima 4923.S',
        vehicleModel: 'Prima 4923.S',
        vehicleType: 'HMV Truck',
        maximumLoadCapacity: 15000.0,
        odometer: 4500.0,
        acquisitionCost: 3500000.0,
        status: 'AVAILABLE',
      },
      {
        registrationNumber: 'DL01CD5678',
        vehicleName: 'Ashok Leyland 2518',
        vehicleModel: '2518 TT',
        vehicleType: 'HMV Truck',
        maximumLoadCapacity: 18000.0,
        odometer: 12000.0,
        acquisitionCost: 4200000.0,
        status: 'AVAILABLE',
      },
      {
        registrationNumber: 'GJ05EF9012',
        vehicleName: 'Mahindra Bolero Pickup',
        vehicleModel: 'Bolero Camper',
        vehicleType: 'LMV Truck',
        maximumLoadCapacity: 1500.0,
        odometer: 8200.0,
        acquisitionCost: 850000.0,
        status: 'AVAILABLE',
      },
    ],
  });
  console.log('  ✅ 3 vehicles seeded');

  // Seed drivers
  await prisma.driver.createMany({
    skipDuplicates: true,
    data: [
      {
        fullName: 'Ramesh Kumar',
        licenseNumber: 'MH-14-20190045321',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2027-03-15'),
        contactNumber: '9876543210',
        safetyScore: 95.5,
        status: 'AVAILABLE',
      },
      {
        fullName: 'Suresh Patil',
        licenseNumber: 'DL-09-20180023456',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2026-11-20'),
        contactNumber: '9123456780',
        safetyScore: 88.0,
        status: 'AVAILABLE',
      },
      {
        fullName: 'Anita Sharma',
        licenseNumber: 'GJ-01-20210067890',
        licenseCategory: 'LMV',
        licenseExpiryDate: new Date('2028-07-10'),
        contactNumber: '9988776655',
        safetyScore: 99.0,
        status: 'AVAILABLE',
      },
      {
        fullName: 'Vijay Mehta',
        licenseNumber: 'MH-04-20150009876',
        licenseCategory: 'HMV',
        licenseExpiryDate: new Date('2025-01-01'),
        contactNumber: '9765432109',
        safetyScore: 72.0,
        status: 'SUSPENDED',
      },
    ],
  });
  console.log('  ✅ 4 drivers seeded (Vijay Mehta = expired + suspended for testing)');

  // Seed trips
  await prisma.trip.createMany({
    skipDuplicates: true,
    data: [
      {
        tripNumber: 'TR-001',
        source: 'Mumbai',
        destination: 'Pune',
        cargoWeight: 12000.0,
        plannedDistance: 150.0,
        actualDistance: 150.0,
        startTime: new Date('2026-07-01T08:00:00Z'),
        endTime: new Date('2026-07-01T12:00:00Z'),
        status: 'COMPLETED',
        vehicleId: 1,
        driverId: 1
      },
      {
        tripNumber: 'TR-002',
        source: 'Delhi',
        destination: 'Agra',
        cargoWeight: 14000.0,
        plannedDistance: 230.0,
        actualDistance: 240.0,
        startTime: new Date('2026-07-05T06:00:00Z'),
        endTime: new Date('2026-07-05T11:30:00Z'),
        status: 'COMPLETED',
        vehicleId: 2,
        driverId: 2
      },
      {
        tripNumber: 'TR-003',
        source: 'Ahmedabad',
        destination: 'Surat',
        cargoWeight: 1000.0,
        plannedDistance: 260.0,
        actualDistance: null,
        startTime: new Date('2026-07-12T10:00:00Z'),
        endTime: null,
        status: 'DISPATCHED',
        vehicleId: 3,
        driverId: 3
      }
    ]
  });
  console.log('  ✅ 3 trips seeded');

  // Seed fuel logs
  await prisma.fuelLog.createMany({
    skipDuplicates: true,
    data: [
      {
        vehicleId: 1,
        tripId: 1,
        liters: 45.0,
        cost: 4500.0,
        fuelDate: new Date('2026-07-01T08:30:00Z')
      },
      {
        vehicleId: 2,
        tripId: 2,
        liters: 70.0,
        cost: 7000.0,
        fuelDate: new Date('2026-07-05T06:30:00Z')
      },
      {
        vehicleId: 3,
        tripId: 3,
        liters: 20.0,
        cost: 2000.0,
        fuelDate: new Date('2026-07-12T10:15:00Z')
      }
    ]
  });
  console.log('  ✅ 3 fuel logs seeded');

  // Seed maintenance
  await prisma.maintenance.createMany({
    skipDuplicates: true,
    data: [
      {
        vehicleId: 1,
        maintenanceType: 'Engine Tuning',
        description: 'Routine diesel tuning and oil change',
        cost: 15000.0,
        startDate: new Date('2026-06-15T09:00:00Z'),
        endDate: new Date('2026-06-15T16:00:00Z'),
        status: 'COMPLETED'
      },
      {
        vehicleId: 2,
        maintenanceType: 'Brake Replacement',
        description: 'Heavy duty brake shoe kit install',
        cost: 25000.0,
        startDate: new Date('2026-06-20T10:00:00Z'),
        endDate: new Date('2026-06-21T12:00:00Z'),
        status: 'COMPLETED'
      }
    ]
  });
  console.log('  ✅ 2 maintenance logs seeded');

  // Seed expenses
  await prisma.expense.createMany({
    skipDuplicates: true,
    data: [
      {
        vehicleId: 1,
        expenseType: 'FUEL',
        amount: 4500.0,
        description: 'Trip 1 Fuel Refill',
        expenseDate: new Date('2026-07-01T08:30:00Z')
      },
      {
        vehicleId: 1,
        expenseType: 'MAINTENANCE',
        amount: 15000.0,
        description: 'Engine Tuning service bill',
        expenseDate: new Date('2026-06-15T16:00:00Z')
      },
      {
        vehicleId: 2,
        expenseType: 'FUEL',
        amount: 7000.0,
        description: 'Trip 2 Fuel Refill',
        expenseDate: new Date('2026-07-05T06:30:00Z')
      },
      {
        vehicleId: 2,
        expenseType: 'MAINTENANCE',
        amount: 25000.0,
        description: 'Brake replacement bill',
        expenseDate: new Date('2026-06-21T12:00:00Z')
      },
      {
        vehicleId: 3,
        expenseType: 'FUEL',
        amount: 2000.0,
        description: 'Trip 3 Fuel Refill',
        expenseDate: new Date('2026-07-12T10:15:00Z')
      }
    ]
  });
  console.log('  ✅ 5 expense logs seeded');

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
