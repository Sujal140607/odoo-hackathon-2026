import { PrismaClient } from '@prisma/client';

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
