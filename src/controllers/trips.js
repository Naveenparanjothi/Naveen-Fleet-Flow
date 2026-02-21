const prisma = require('../config/db');

exports.getTrips = async (req, res, next) => {
    try {
        const trips = await prisma.trip.findMany({
            include: {
                vehicle: true,
                driver: true,
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(trips);
    } catch (error) {
        next(error);
    }
};

exports.createTrip = async (req, res, next) => {
    try {
        const { vehicleId, driverId, cargoWeight } = req.body;

        // Validate vehicle
        const vehicle = await prisma.vehicle.findUnique({ where: { id: parseInt(vehicleId) } });
        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
        if (vehicle.status !== 'AVAILABLE') return res.status(400).json({ message: 'Vehicle is not available' });
        if (cargoWeight > vehicle.maxCapacity) return res.status(400).json({ message: 'Cargo weight exceeds vehicle max capacity' });

        // Validate driver
        const driver = await prisma.driver.findUnique({ where: { id: parseInt(driverId) } });
        if (!driver) return res.status(404).json({ message: 'Driver not found' });
        if (driver.status !== 'ON_DUTY') return res.status(400).json({ message: 'Driver is not on duty' });
        if (new Date(driver.expiryDate) < new Date()) return res.status(400).json({ message: 'Driver license expired' });

        // Create trip transaction (trip creation + updates to status)
        const trip = await prisma.$transaction(async (tx) => {
            const newTrip = await tx.trip.create({
                data: {
                    vehicleId: parseInt(vehicleId),
                    driverId: parseInt(driverId),
                    cargoWeight: parseFloat(cargoWeight),
                    status: 'DISPATCHED',
                    dispatchDate: new Date(),
                },
            });

            await tx.vehicle.update({
                where: { id: parseInt(vehicleId) },
                data: { status: 'ON_TRIP' },
            });

            await tx.driver.update({
                where: { id: parseInt(driverId) },
                data: { status: 'OFF_DUTY' }, // Or remain ON_DUTY, but usually unavailable for another trip
            });

            return newTrip;
        });

        res.status(201).json(trip);
    } catch (error) {
        next(error);
    }
};

exports.updateTripStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const trip = await prisma.trip.findUnique({ where: { id: parseInt(id) } });
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        const updatedTrip = await prisma.$transaction(async (tx) => {
            const uTrip = await tx.trip.update({
                where: { id: parseInt(id) },
                data: {
                    status,
                    completionDate: status === 'COMPLETED' ? new Date() : trip.completionDate,
                },
            });

            if (status === 'COMPLETED' || status === 'CANCELLED') {
                // Revert vehicle and driver status
                await tx.vehicle.update({
                    where: { id: trip.vehicleId },
                    data: { status: 'AVAILABLE' },
                });
                await tx.driver.update({
                    where: { id: trip.driverId },
                    data: { status: 'ON_DUTY' },
                });
            }
            return uTrip;
        });

        res.json(updatedTrip);
    } catch (error) {
        next(error);
    }
};
