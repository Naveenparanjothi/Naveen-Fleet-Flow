const prisma = require('../config/db');

exports.getFuelLogs = async (req, res, next) => {
    try {
        const logs = await prisma.fuelLog.findMany({ include: { vehicle: true } });
        res.json(logs);
    } catch (error) { next(error); }
};

exports.addFuelLog = async (req, res, next) => {
    try {
        const { vehicleId, liters, cost } = req.body;
        const log = await prisma.fuelLog.create({
            data: { vehicleId: parseInt(vehicleId), liters: parseFloat(liters), cost: parseFloat(cost) }
        });
        res.status(201).json(log);
    } catch (error) { next(error); }
};

exports.getMaintenanceLogs = async (req, res, next) => {
    try {
        const logs = await prisma.maintenanceLog.findMany({ include: { vehicle: true } });
        res.json(logs);
    } catch (error) { next(error); }
};

exports.addMaintenanceLog = async (req, res, next) => {
    try {
        const { vehicleId, serviceType, cost } = req.body;

        const [log, vehicle] = await prisma.$transaction([
            prisma.maintenanceLog.create({
                data: { vehicleId: parseInt(vehicleId), serviceType, cost: parseFloat(cost) }
            }),
            prisma.vehicle.update({
                where: { id: parseInt(vehicleId) },
                data: { status: 'IN_SHOP' } // Sets to In Shop when maintenance added
            })
        ]);

        res.status(201).json(log);
    } catch (error) { next(error); }
};
