const prisma = require('../config/db');

exports.getDrivers = async (req, res, next) => {
    try {
        const drivers = await prisma.driver.findMany();
        res.json(drivers);
    } catch (error) {
        next(error);
    }
};

exports.createDriver = async (req, res, next) => {
    try {
        const { name, licenseNumber, licenseCategory, expiryDate } = req.body;

        const driverExists = await prisma.driver.findUnique({
            where: { licenseNumber },
        });

        if (driverExists) {
            return res.status(400).json({ message: 'Driver with this license already exists' });
        }

        const driver = await prisma.driver.create({
            data: {
                name,
                licenseNumber,
                licenseCategory,
                expiryDate: new Date(expiryDate),
            },
        });

        res.status(201).json(driver);
    } catch (error) {
        next(error);
    }
};

exports.updateDriverStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const driver = await prisma.driver.update({
            where: { id: parseInt(id) },
            data: { status },
        });

        res.json(driver);
    } catch (error) {
        next(error);
    }
};

exports.updateDriver = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, licenseNumber, licenseCategory, expiryDate, status } = req.body;

        const driver = await prisma.driver.update({
            where: { id: parseInt(id) },
            data: {
                name,
                licenseNumber,
                licenseCategory,
                expiryDate: new Date(expiryDate),
                status
            },
        });

        res.json(driver);
    } catch (error) {
        next(error);
    }
};

exports.deleteDriver = async (req, res, next) => {
    try {
        const { id } = req.params;
        await prisma.driver.delete({
            where: { id: parseInt(id) },
        });
        res.json({ message: 'Driver removed' });
    } catch (error) {
        next(error);
    }
};
