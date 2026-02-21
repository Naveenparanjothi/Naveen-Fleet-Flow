const prisma = require('../config/db');

exports.getVehicles = async (req, res, next) => {
    try {
        const vehicles = await prisma.vehicle.findMany();
        res.json(vehicles);
    } catch (error) {
        next(error);
    }
};

exports.createVehicle = async (req, res, next) => {
    try {
        const {
            name,
            licensePlate,
            vehicleType,
            maxCapacity,
            odometer,
            acquisitionCost,
        } = req.body;

        const vehicleExists = await prisma.vehicle.findUnique({
            where: { licensePlate },
        });

        if (vehicleExists) {
            return res.status(400).json({ message: 'Vehicle already exists' });
        }

        const vehicle = await prisma.vehicle.create({
            data: {
                name,
                licensePlate,
                vehicleType,
                maxCapacity: parseFloat(maxCapacity),
                odometer: parseFloat(odometer),
                acquisitionCost: parseFloat(acquisitionCost),
            },
        });

        res.status(201).json(vehicle);
    } catch (error) {
        next(error);
    }
};

exports.updateVehicleStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const vehicle = await prisma.vehicle.update({
            where: { id: parseInt(id) },
            data: { status },
        });

        res.json(vehicle);
    } catch (error) {
        next(error);
    }
};

exports.updateVehicle = async (req, res, next) => {
    try {
        const { id } = req.params;
        const {
            name,
            licensePlate,
            vehicleType,
            maxCapacity,
            odometer,
            acquisitionCost,
            status
        } = req.body;

        const vehicle = await prisma.vehicle.update({
            where: { id: parseInt(id) },
            data: {
                name,
                licensePlate,
                vehicleType,
                maxCapacity: parseFloat(maxCapacity),
                odometer: parseFloat(odometer),
                acquisitionCost: parseFloat(acquisitionCost),
                status
            },
        });

        res.json(vehicle);
    } catch (error) {
        next(error);
    }
};

exports.deleteVehicle = async (req, res, next) => {
    try {
        const { id } = req.params;
        await prisma.vehicle.delete({
            where: { id: parseInt(id) },
        });
        res.json({ message: 'Vehicle removed' });
    } catch (error) {
        next(error);
    }
};
