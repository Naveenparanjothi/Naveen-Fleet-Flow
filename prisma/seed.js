const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Clear existing (Order is important because of foreign keys)
    await prisma.fuelLog.deleteMany();
    await prisma.maintenanceLog.deleteMany();
    await prisma.trip.deleteMany();
    await prisma.driver.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.user.deleteMany();

    // Create Users
    const password = await bcrypt.hash('admin123', 10);
    const manager = await prisma.user.create({
        data: { name: 'Admin Manager', email: 'admin@fleet.com', password, role: 'MANAGER' }
    });
    const dispatcher = await prisma.user.create({
        data: { name: 'Dispatcher Tom', email: 'tom@fleet.com', password, role: 'DISPATCHER' }
    });

    // Create Vehicles
    const v1 = await prisma.vehicle.create({
        data: { name: 'Volvo Truck 1', vehicleType: 'Heavy Truck', odometer: 15000, acquisitionCost: 150000, licensePlate: 'DEF-456', status: 'AVAILABLE', maxCapacity: 25000 }
    });
    const v2 = await prisma.vehicle.create({
        data: { name: 'Mercedes Delivery', vehicleType: 'Van', odometer: 22000, acquisitionCost: 65000, licensePlate: 'XYZ-789', status: 'AVAILABLE', maxCapacity: 20000 }
    });
    const v3 = await prisma.vehicle.create({
        data: { name: 'Scania Hauler', vehicleType: 'Heavy Truck', odometer: 5000, acquisitionCost: 180000, licensePlate: 'TRK-123', status: 'IN_SHOP', maxCapacity: 22000 }
    });

    // Create Drivers
    const d1 = await prisma.driver.create({
        data: { name: 'John Doe', licenseNumber: 'DL-12345', licenseCategory: 'Class A', safetyScore: 95.5, expiryDate: new Date('2026-10-15'), status: 'ON_DUTY' }
    });
    const d2 = await prisma.driver.create({
        data: { name: 'Sarah Connor', licenseNumber: 'DL-98765', licenseCategory: 'Class B', safetyScore: 100, expiryDate: new Date('2025-05-20'), status: 'ON_DUTY' }
    });

    // Create some dummy trips and logs to populate dashboard
    await prisma.trip.create({
        data: { vehicleId: v1.id, driverId: d1.id, cargoWeight: 15000, status: 'COMPLETED', dispatchDate: new Date('2025-01-01'), completionDate: new Date('2025-01-02') }
    });

    await prisma.fuelLog.create({
        data: { vehicleId: v1.id, liters: 150.5, cost: 300.75 }
    })

    await prisma.maintenanceLog.create({
        data: { vehicleId: v3.id, serviceType: 'Engine Overhaul', cost: 1200.00 }
    })

    console.log('Database seeded with Users, Vehicles, Drivers, and initial data!');
    console.log('Login with: admin@fleet.com / admin123');
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
